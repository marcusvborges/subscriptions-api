import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionCancelledPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionCancelledEvent extends BaseEvent<SubscriptionCancelledPayload> {
  eventType = EventNames.SubscriptionCancelled;
}
