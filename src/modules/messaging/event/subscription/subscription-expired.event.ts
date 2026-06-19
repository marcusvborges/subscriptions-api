import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionExpiredPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionExpiredEvent extends BaseEvent<SubscriptionExpiredPayload> {
  eventType = EventNames.SubscriptionExpired;
}
