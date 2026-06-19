import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionActivatedPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionActivatedEvent extends BaseEvent<SubscriptionActivatedPayload> {
  eventType = EventNames.SubscriptionActivated;
}
