import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionPaymentFailedPayload } from './subscription-payment-failed.payload';

export class SubscriptionPaymentFailedEvent extends BaseEvent<SubscriptionPaymentFailedPayload> {
  eventType = EventNames.SubscriptionPaymentFailed;
}
