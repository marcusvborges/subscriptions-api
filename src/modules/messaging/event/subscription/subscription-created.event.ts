import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionCreatedPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionCreatedEvent extends BaseEvent<SubscriptionCreatedPayload> {
  eventType = EventNames.SubscriptionCreated;
}
