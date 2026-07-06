import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionExpiredPayload } from './subscription-expired.payload';

export class SubscriptionExpiredEvent extends BaseEvent<SubscriptionExpiredPayload> {
  eventType = EventNames.SubscriptionExpired;
}
