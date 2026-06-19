import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionPaymentFailedPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionPaymentFailedEvent extends BaseEvent<SubscriptionPaymentFailedPayload> {
  eventType = EventNames.SubscriptionPaymentFailed;
}
