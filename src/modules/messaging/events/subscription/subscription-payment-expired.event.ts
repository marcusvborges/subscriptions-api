import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionPaymentExpiredPayload } from './subscription-payment-expired.payload';

export class SubscriptionPaymentExpiredEvent extends BaseEvent<SubscriptionPaymentExpiredPayload> {
  eventType = EventNames.SubscriptionPaymentExpired;
}
