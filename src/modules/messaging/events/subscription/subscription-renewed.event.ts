import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionRenewedPayload } from './subscription-renewed.payload';

export class SubscriptionRenewedEvent extends BaseEvent<SubscriptionRenewedPayload> {
  eventType = EventNames.SubscriptionRenewed;
}
