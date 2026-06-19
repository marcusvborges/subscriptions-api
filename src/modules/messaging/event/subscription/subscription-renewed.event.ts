import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface SubscriptionRenewedPayload {
  subscriptionId: string;
  userId: string;
  planId: string;
}

export class SubscriptionRenewedEvent extends BaseEvent<SubscriptionRenewedPayload> {
  eventType = EventNames.SubscriptionRenewed;
}
