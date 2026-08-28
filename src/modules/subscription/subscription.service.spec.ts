import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SubscriptionService } from './subscription.service';
import { Subscription } from './entities/subscription.entity';
import { UserService } from '../user/user.service';
import { PlanService } from '../plan/plan.service';
import { User } from '../user/entities/user.entity';
import { Plan } from '../plan/entities/plan.entity';
import { PlanPrice } from '../plan/entities/plan-price.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { Role } from '../user/enum/role.enum';
import { BillingInterval } from '../plan/enum/billingInterval.enum';
import { SubscriptionStatus } from './enum/subscription-status.enum';
import { DomainEventPublisherService } from '../messaging/publishers/domain-event.publisher';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let mockSubscriptionRepository: Record<string, jest.Mock>;
  let mockUserService: Record<string, jest.Mock>;
  let mockPlanService: Record<string, jest.Mock>;
  let mockPublisher: {
    publish: jest.Mock;
  };

  const createMockUser = (overrides = {}): User => ({
    id: 'user-001',
    fullName: 'John Doe',
    email: 'john@example.com',
    password: 'hashed-password',
    role: Role.USER,
    subscriptions: [],
    auths: [],
    refreshTokens: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const createMockPlan = (overrides = {}): Plan => ({
    id: 'plan-001',
    name: 'Premium Plan',
    description: 'Premium features',
    active: true,
    category: 'Premium',
    features: { feature1: true },
    prices: [],
    subscriptions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const createMockPrice = (overrides = {}): PlanPrice => ({
    id: 'price-001',
    plan: createMockPlan(),
    interval: BillingInterval.MONTH,
    amount: 99.99,
    currency: 'BRL',
    trialAvailable: false,
    trialDays: null,
    metadata: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const createMockSubscription = (
    overrides: Partial<Subscription> = {},
  ): Subscription => {
    const now = new Date();

    return {
      id: 'sub-001',
      user: createMockUser(),
      plan: createMockPlan(),
      price: createMockPrice(),
      status: SubscriptionStatus.PENDING_PAYMENT,
      startDate: undefined,
      canceledAt: undefined,
      expiresAt: undefined,
      paymentDueAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };
  };

  beforeEach(async () => {
    mockSubscriptionRepository = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      count: jest.fn(),
    };

    mockUserService = {
      findOne: jest.fn(),
    };

    mockPlanService = {
      findOne: jest.fn(),
      findPriceById: jest.fn(),
    };

    mockPublisher = {
      publish: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getRepositoryToken(Subscription),
          useValue: mockSubscriptionRepository,
        },
        {
          provide: UserService,
          useValue: mockUserService,
        },
        {
          provide: PlanService,
          useValue: mockPlanService,
        },
        {
          provide: DomainEventPublisherService,
          useValue: mockPublisher,
        },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a subscription with PENDING_PAYMENT status', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'plan-001',
        planPriceId: 'price-001',
      };

      const user = createMockUser();
      const plan = createMockPlan();
      const price = createMockPrice({ plan });

      const subscription = createMockSubscription({
        user,
        plan,
        price,
        status: SubscriptionStatus.PENDING_PAYMENT,
      });

      mockUserService.findOne.mockResolvedValue(user);
      mockPlanService.findOne.mockResolvedValue(plan);
      mockPlanService.findPriceById.mockResolvedValue(price);
      mockSubscriptionRepository.findOne.mockResolvedValue(null);
      mockSubscriptionRepository.create.mockReturnValue(subscription);
      mockSubscriptionRepository.save.mockResolvedValue(subscription);

      const result = await service.create(dto);

      expect(result).toBeDefined();
      expect(result.status).toBe(SubscriptionStatus.PENDING_PAYMENT);
      expect(result.paymentDueAt).toBeInstanceOf(Date);

      expect(mockSubscriptionRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          user,
          plan,
          price,
          status: SubscriptionStatus.PENDING_PAYMENT,
          paymentDueAt: expect.any(Date),
        }),
      );

      expect(mockSubscriptionRepository.save).toHaveBeenCalledWith(
        subscription,
      );

      expect(mockPublisher.publish).toHaveBeenCalledTimes(1);
    });

    it('should throw NotFoundException if user is not found', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'invalid-user',
        planId: 'plan-001',
        planPriceId: 'price-001',
      };

      mockUserService.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);

      expect(mockSubscriptionRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if plan is not found', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'invalid-plan',
        planPriceId: 'price-001',
      };

      mockUserService.findOne.mockResolvedValue(createMockUser());
      mockPlanService.findOne.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);

      expect(mockSubscriptionRepository.create).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if plan price is not found', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'plan-001',
        planPriceId: 'invalid-price',
      };

      mockUserService.findOne.mockResolvedValue(createMockUser());
      mockPlanService.findOne.mockResolvedValue(createMockPlan());
      mockPlanService.findPriceById.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if price does not belong to plan', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'plan-001',
        planPriceId: 'price-001',
      };

      const plan = createMockPlan();
      const differentPlan = createMockPlan({
        id: 'plan-999',
      });

      const price = createMockPrice({
        plan: differentPlan,
      });

      mockUserService.findOne.mockResolvedValue(createMockUser());
      mockPlanService.findOne.mockResolvedValue(plan);
      mockPlanService.findPriceById.mockResolvedValue(price);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should reject a user with an active subscription', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'plan-001',
        planPriceId: 'price-001',
      };

      const user = createMockUser();
      const plan = createMockPlan();
      const price = createMockPrice({ plan });

      const activeSubscription = createMockSubscription({
        status: SubscriptionStatus.ACTIVE,
      });

      mockUserService.findOne.mockResolvedValue(user);
      mockPlanService.findOne.mockResolvedValue(plan);
      mockPlanService.findPriceById.mockResolvedValue(price);
      mockSubscriptionRepository.findOne.mockResolvedValue(activeSubscription);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);

      expect(mockSubscriptionRepository.findOne).toHaveBeenCalledWith({
        where: {
          user: { id: 'user-001' },
          status: SubscriptionStatus.ACTIVE,
        },
      });
    });

    it('should allow a new subscription after a previous subscription was cancelled', async () => {
      const dto: CreateSubscriptionDto = {
        userId: 'user-001',
        planId: 'plan-001',
        planPriceId: 'price-001',
      };

      const user = createMockUser();
      const plan = createMockPlan();
      const price = createMockPrice({ plan });

      const subscription = createMockSubscription({
        user,
        plan,
        price,
        status: SubscriptionStatus.PENDING_PAYMENT,
      });

      mockUserService.findOne.mockResolvedValue(user);
      mockPlanService.findOne.mockResolvedValue(plan);
      mockPlanService.findPriceById.mockResolvedValue(price);

      mockSubscriptionRepository.findOne.mockResolvedValue(null);
      mockSubscriptionRepository.create.mockReturnValue(subscription);
      mockSubscriptionRepository.save.mockResolvedValue(subscription);

      const result = await service.create(dto);

      expect(result.status).toBe(SubscriptionStatus.PENDING_PAYMENT);
    });
  });

  describe('confirmPayment', () => {
    it('should activate a subscription after payment confirmation', async () => {
      const mockSubscription = createMockSubscription({
        status: SubscriptionStatus.PENDING_PAYMENT,
        paymentDueAt: new Date(),
        price: createMockPrice({
          interval: BillingInterval.MONTH,
        }),
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(mockSubscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.confirmPayment(mockSubscription.id);

      expect(result.status).toBe(SubscriptionStatus.ACTIVE);
      expect(result.paymentDueAt).toBeNull();
      expect(result.startDate).toBeInstanceOf(Date);
      expect(result.expiresAt).toBeInstanceOf(Date);

      expect(result.expiresAt!.getTime()).toBeGreaterThan(
        result.startDate!.getTime(),
      );

      expect(mockPublisher.publish).toHaveBeenCalledTimes(1);
    });

    it('should calculate one month expiration for monthly plans', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.PENDING_PAYMENT,
        price: createMockPrice({
          interval: BillingInterval.MONTH,
        }),
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.confirmPayment(subscription.id);

      const expectedMonth =
        result.startDate!.getMonth() === 11
          ? 0
          : result.startDate!.getMonth() + 1;

      expect(result.expiresAt!.getMonth()).toBe(expectedMonth);
    });

    it('should calculate one year expiration for yearly plans', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.PENDING_PAYMENT,
        price: createMockPrice({
          interval: BillingInterval.YEAR,
        }),
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.confirmPayment(subscription.id);

      expect(result.expiresAt!.getFullYear()).toBe(
        result.startDate!.getFullYear() + 1,
      );
    });

    it('should throw NotFoundException if subscription does not exist', async () => {
      mockSubscriptionRepository.findOne.mockResolvedValue(null);

      await expect(service.confirmPayment('invalid-sub')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should reject confirmation when subscription is not pending payment', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.ACTIVE,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);

      await expect(service.confirmPayment(subscription.id)).rejects.toThrow(
        BadRequestException,
      );

      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('cancel', () => {
    it('should cancel active subscription', async () => {
      const mockSubscription = createMockSubscription({
        status: SubscriptionStatus.ACTIVE,
        canceledAt: undefined,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(mockSubscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.cancel(mockSubscription.id);

      expect(result.status).toBe(SubscriptionStatus.CANCELLED);
      expect(result.canceledAt).toBeDefined();
      expect(mockSubscriptionRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should reject cancellation of an already cancelled subscription', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.CANCELLED,
        canceledAt: new Date(),
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);

      await expect(service.cancel(subscription.id)).rejects.toThrow(
        BadRequestException,
      );

      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });

    it('should reject cancellation of an expired subscription', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.EXPIRED,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);

      await expect(service.cancel(subscription.id)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw NotFoundException if subscription does not exist', async () => {
      mockSubscriptionRepository.findOne.mockResolvedValue(null);

      await expect(service.cancel('invalid-sub')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('expirePendingPayment', () => {
    it('should expire a pending payment subscription', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.PENDING_PAYMENT,
        paymentDueAt: new Date(Date.now() - 60_000),
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.expirePendingPayment(subscription.id);

      expect(result.status).toBe(SubscriptionStatus.EXPIRED);
      expect(result.paymentDueAt).toBeNull();

      expect(mockPublisher.publish).toHaveBeenCalledTimes(1);
    });

    it('should reject expiration if subscription is not pending payment', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.ACTIVE,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);

      await expect(
        service.expirePendingPayment(subscription.id),
      ).rejects.toThrow(BadRequestException);

      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findOverduePendingSubscriptions', () => {
    it('should find pending subscriptions whose payment window has expired', async () => {
      const subscriptions = [
        createMockSubscription({
          status: SubscriptionStatus.PENDING_PAYMENT,
          paymentDueAt: new Date(Date.now() - 60_000),
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      const result = await service.findOverduePendingSubscriptions();

      expect(result).toEqual(subscriptions);

      expect(mockSubscriptionRepository.find).toHaveBeenCalledWith({
        where: {
          status: SubscriptionStatus.PENDING_PAYMENT,
          paymentDueAt: expect.any(Object),
        },
        relations: ['user', 'plan'],
      });
    });
  });

  describe('expireOverdueSubscriptions', () => {
    it('should expire all overdue pending subscriptions', async () => {
      const subscriptions = [
        createMockSubscription({
          id: 'sub-001',
          status: SubscriptionStatus.PENDING_PAYMENT,
        }),
        createMockSubscription({
          id: 'sub-002',
          status: SubscriptionStatus.PENDING_PAYMENT,
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      mockSubscriptionRepository.findOne
        .mockResolvedValueOnce(subscriptions[0])
        .mockResolvedValueOnce(subscriptions[1]);

      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.expireOverdueSubscriptions();

      expect(result).toBe(2);
      expect(mockSubscriptionRepository.save).toHaveBeenCalledTimes(2);
      expect(mockPublisher.publish).toHaveBeenCalledTimes(2);
    });

    it('should return zero when there are no overdue subscriptions', async () => {
      mockSubscriptionRepository.find.mockResolvedValue([]);

      const result = await service.expireOverdueSubscriptions();

      expect(result).toBe(0);
      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('expireSubscription', () => {
    it('should expire an active subscription', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.ACTIVE,
        startDate: new Date(),
        expiresAt: new Date(Date.now() - 60_000),
        paymentDueAt: null,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);
      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.expireSubscription(subscription.id);

      expect(result.status).toBe(SubscriptionStatus.EXPIRED);

      expect(mockPublisher.publish).toHaveBeenCalledTimes(1);
    });

    it('should reject expiration if subscription is not active', async () => {
      const subscription = createMockSubscription({
        status: SubscriptionStatus.PENDING_PAYMENT,
      });

      mockSubscriptionRepository.findOne.mockResolvedValue(subscription);

      await expect(service.expireSubscription(subscription.id)).rejects.toThrow(
        BadRequestException,
      );

      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findExpiredSubscriptions', () => {
    it('should find active subscriptions whose billing period has expired', async () => {
      const subscriptions = [
        createMockSubscription({
          status: SubscriptionStatus.ACTIVE,
          expiresAt: new Date(Date.now() - 60_000),
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      const result = await service.findExpiredSubscriptions();

      expect(result).toEqual(subscriptions);

      expect(mockSubscriptionRepository.find).toHaveBeenCalledWith({
        where: {
          status: SubscriptionStatus.ACTIVE,
          expiresAt: expect.any(Object),
        },
        relations: ['user', 'plan'],
      });
    });
  });

  describe('expireActiveSubscriptions', () => {
    it('should expire all active subscriptions whose billing period has ended', async () => {
      const subscriptions = [
        createMockSubscription({
          id: 'sub-001',
          status: SubscriptionStatus.ACTIVE,
        }),
        createMockSubscription({
          id: 'sub-002',
          status: SubscriptionStatus.ACTIVE,
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      mockSubscriptionRepository.findOne
        .mockResolvedValueOnce(subscriptions[0])
        .mockResolvedValueOnce(subscriptions[1]);

      mockSubscriptionRepository.save.mockImplementation(
        (entity: Subscription) => entity,
      );

      const result = await service.expireActiveSubscriptions();

      expect(result).toBe(2);
      expect(mockSubscriptionRepository.save).toHaveBeenCalledTimes(2);
      expect(mockPublisher.publish).toHaveBeenCalledTimes(2);
    });

    it('should return zero when there are no expired active subscriptions', async () => {
      mockSubscriptionRepository.find.mockResolvedValue([]);

      const result = await service.expireActiveSubscriptions();

      expect(result).toBe(0);
      expect(mockSubscriptionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should retrieve single subscription by id', async () => {
      const mockSubscription = createMockSubscription();

      mockSubscriptionRepository.findOne.mockResolvedValue(mockSubscription);

      const result = await service.findOne(mockSubscription.id);

      expect(result).toBe(mockSubscription);
      expect(mockSubscriptionRepository.findOne).toHaveBeenCalledWith({
        where: { id: mockSubscription.id },
        relations: ['user', 'plan'],
      });
    });

    it('should throw NotFoundException if subscription not found', async () => {
      mockSubscriptionRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-sub')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findByUser', () => {
    it('should return all subscriptions for a user', async () => {
      const userId = 'user-001';

      const subscriptions = [
        createMockSubscription({
          user: createMockUser({ id: userId }),
          status: SubscriptionStatus.ACTIVE,
        }),
        createMockSubscription({
          id: 'sub-002',
          user: createMockUser({ id: userId }),
          status: SubscriptionStatus.CANCELLED,
          canceledAt: new Date(),
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      const result = await service.findByUser(userId);

      expect(result).toHaveLength(2);

      expect(mockSubscriptionRepository.find).toHaveBeenCalledWith({
        where: {
          user: { id: userId },
        },
        relations: ['plan'],
      });
    });

    it('should preserve subscription status in history', async () => {
      const subscriptions = [
        createMockSubscription({
          status: SubscriptionStatus.ACTIVE,
        }),
        createMockSubscription({
          id: 'sub-002',
          status: SubscriptionStatus.CANCELLED,
          canceledAt: new Date(),
        }),
        createMockSubscription({
          id: 'sub-003',
          status: SubscriptionStatus.EXPIRED,
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      const result = await service.findByUser('user-001');

      expect(result[0].status).toBe(SubscriptionStatus.ACTIVE);
      expect(result[1].status).toBe(SubscriptionStatus.CANCELLED);
      expect(result[2].status).toBe(SubscriptionStatus.EXPIRED);
    });
  });

  describe('findAll', () => {
    it('should retrieve all subscriptions with relations', async () => {
      const subscriptions = [
        createMockSubscription(),
        createMockSubscription({
          id: 'sub-002',
        }),
      ];

      mockSubscriptionRepository.find.mockResolvedValue(subscriptions);

      const result = await service.findAll();

      expect(result).toHaveLength(2);

      expect(mockSubscriptionRepository.find).toHaveBeenCalledWith({
        relations: ['user', 'plan'],
      });
    });
  });

  describe('countActiveSubscriptionsByPlan', () => {
    it('should count active subscriptions for a plan', async () => {
      mockSubscriptionRepository.count.mockResolvedValue(5);

      const result = await service.countActiveSubscriptionsByPlan('plan-001');

      expect(result).toBe(5);
      expect(mockSubscriptionRepository.count).toHaveBeenCalledWith({
        where: { plan: { id: 'plan-001' }, status: SubscriptionStatus.ACTIVE },
      });
    });

    it('should return zero if no active subscriptions for plan', async () => {
      mockSubscriptionRepository.count.mockResolvedValue(0);

      const result = await service.countActiveSubscriptionsByPlan('plan-001');

      expect(result).toBe(0);
    });
  });
});
