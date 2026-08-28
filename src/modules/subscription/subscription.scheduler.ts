import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionService } from './subscription.service';

@Injectable()
export class SubscriptionScheduler {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handlePendingPayments() {
    await this.subscriptionService.expireOverdueSubscriptions();
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handleExpiredSubscriptions() {
    await this.subscriptionService.expireActiveSubscriptions();
  }
}
