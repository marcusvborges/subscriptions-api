import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LessThan, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { SubscriptionStatus } from './enum/subscription-status.enum';
import { Subscription } from './entities/subscription.entity';
import { PlanService } from '../plan/plan.service';
import { UserService } from '../user/user.service';
import { DomainEventPublisherService } from '../messaging/publishers/domain-event.publisher';
import { SubscriptionCreatedEvent } from '../messaging/events/subscription/subscription-created.event';
import { SubscriptionCancelledEvent } from '../messaging/events/subscription/subscription-cancelled.event';
import { SubscriptionActivatedEvent } from '../messaging/events/subscription/subscription-activated.event';
import { SubscriptionPaymentExpiredEvent } from '../messaging/events/subscription/subscription-payment-expired.event';
import { BillingInterval } from '../plan/enum/billingInterval.enum';
import { SubscriptionExpiredEvent } from '../messaging/events/subscription/subscription-expired.event';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepository: Repository<Subscription>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => PlanService))
    private readonly planService: PlanService,
    private readonly publisher: DomainEventPublisherService,
  ) {}

  async create(
    createSubscriptionDto: CreateSubscriptionDto,
  ): Promise<Subscription> {
    const user = await this.userService.findOne(createSubscriptionDto.userId);
    if (!user) throw new NotFoundException('User not found');

    const plan = await this.planService.findOne(createSubscriptionDto.planId);
    if (!plan) throw new NotFoundException('Plan not found or inactive');

    const planPrice = await this.planService.findPriceById(
      createSubscriptionDto.planPriceId,
    );
    if (!planPrice) throw new NotFoundException('Plan price not found');
    if (planPrice.plan.id !== plan.id) {
      throw new BadRequestException(
        'Plan price does not belong to the selected plan',
      );
    }

    const activeSubscription = await this.subscriptionRepository.findOne({
      where: {
        user: { id: createSubscriptionDto.userId },
        status: SubscriptionStatus.ACTIVE,
      },
    });
    if (activeSubscription) {
      throw new BadRequestException('User already has an active subscription');
    }

    const subscription = this.subscriptionRepository.create({
      user,
      plan,
      price: planPrice,
      status: SubscriptionStatus.PENDING_PAYMENT,
      paymentDueAt: this.buildPaymentDueDate(),
    });

    await this.subscriptionRepository.save(subscription);

    this.publisher.publish(
      new SubscriptionCreatedEvent({
        subscriptionId: subscription.id,
        userId: user.id,
        planId: plan.id,
      }),
    );

    return subscription;
  }

  findAll() {
    return this.subscriptionRepository.find({
      relations: ['user', 'plan'],
    });
  }

  async findOne(id: string) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    return subscription;
  }

  async findByUser(userId: string) {
    return this.subscriptionRepository.find({
      where: { user: { id: userId } },
      relations: ['plan'],
    });
  }

  async cancel(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });
    if (!subscription) throw new NotFoundException('Subscription not found');

    const terminalStatus = [
      SubscriptionStatus.CANCELLED,
      SubscriptionStatus.EXPIRED,
    ];

    if (terminalStatus.includes(subscription.status)) {
      throw new BadRequestException('Subscription cannot be cancelled');
    }

    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.canceledAt = new Date();

    const cancellerSubscription =
      await this.subscriptionRepository.save(subscription);

    this.publisher.publish(
      new SubscriptionCancelledEvent({
        subscriptionId: cancellerSubscription.id,
        userId: cancellerSubscription.user.id,
        planId: cancellerSubscription.plan.id,
      }),
    );

    return cancellerSubscription;
  }

  async countActiveSubscriptionsByPlan(planId: string): Promise<number> {
    return this.subscriptionRepository.count({
      where: { plan: { id: planId }, status: SubscriptionStatus.ACTIVE },
    });
  }

  async confirmPayment(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });

    if (!subscription) throw new NotFoundException('Subscription not found');

    if (subscription.status !== SubscriptionStatus.PENDING_PAYMENT) {
      throw new BadRequestException('Subscription is not pending payment');
    }

    const startDate = new Date();

    subscription.status = SubscriptionStatus.ACTIVE;
    subscription.paymentDueAt = null;
    subscription.startDate = startDate;
    subscription.expiresAt = this.buildExpirationDate(
      startDate,
      subscription.price.interval,
    );

    const activatedSubscription =
      await this.subscriptionRepository.save(subscription);

    this.publisher.publish(
      new SubscriptionActivatedEvent({
        subscriptionId: activatedSubscription.id,
        userId: activatedSubscription.user.id,
        planId: activatedSubscription.plan.id,
      }),
    );

    return activatedSubscription;
  }

  async expirePendingPayment(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });
    if (!subscription) throw new NotFoundException('Subscription not found');

    if (subscription.status !== SubscriptionStatus.PENDING_PAYMENT) {
      throw new BadRequestException('Subscription is not pending payment');
    }

    subscription.status = SubscriptionStatus.EXPIRED;
    subscription.paymentDueAt = null;

    const expired = await this.subscriptionRepository.save(subscription);

    this.publisher.publish(
      new SubscriptionPaymentExpiredEvent({
        subscriptionId: expired.id,
        userId: expired.user.id,
        planId: expired.plan.id,
      }),
    );

    return expired;
  }

  async findOverduePendingSubscriptions(): Promise<Subscription[]> {
    return this.subscriptionRepository.find({
      where: {
        status: SubscriptionStatus.PENDING_PAYMENT,
        paymentDueAt: LessThan(new Date()),
      },
      relations: ['user', 'plan'],
    });
  }

  async expireOverdueSubscriptions() {
    const overdue = await this.findOverduePendingSubscriptions();

    for (const subscription of overdue) {
      await this.expirePendingPayment(subscription.id);
    }

    return overdue.length;
  }

  async expireSubscription(id: string): Promise<Subscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id },
      relations: ['user', 'plan'],
    });
    if (!subscription) throw new NotFoundException('Subscription not found');

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new BadRequestException('Subscription is not active');
    }

    subscription.status = SubscriptionStatus.EXPIRED;

    const expired = await this.subscriptionRepository.save(subscription);

    this.publisher.publish(
      new SubscriptionExpiredEvent({
        subscriptionId: expired.id,
        userId: expired.user.id,
        planId: expired.plan.id,
      }),
    );

    return expired;
  }

  async findExpiredSubscriptions(): Promise<Subscription[]> {
    return this.subscriptionRepository.find({
      where: {
        status: SubscriptionStatus.ACTIVE,
        expiresAt: LessThan(new Date()),
      },
      relations: ['user', 'plan'],
    });
  }

  async expireActiveSubscriptions() {
    const expired = await this.findExpiredSubscriptions();

    for (const subscription of expired) {
      await this.expireSubscription(subscription.id);
    }

    return expired.length;
  }

  private buildPaymentDueDate(hours = 24): Date {
    const paymentDueDate = new Date();
    paymentDueDate.setHours(paymentDueDate.getHours() + hours);

    return paymentDueDate;
  }

  private buildExpirationDate(
    startDate: Date,
    interval: BillingInterval,
  ): Date {
    const expirationDate = new Date(startDate);

    switch (interval) {
      case BillingInterval.MONTH:
        expirationDate.setMonth(expirationDate.getMonth() + 1);
        break;
      case BillingInterval.YEAR:
        expirationDate.setFullYear(expirationDate.getFullYear() + 1);
        break;
    }

    return expirationDate;
  }
}
