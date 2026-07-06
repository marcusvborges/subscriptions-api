import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionCancelledPayload } from './subscription-cancelled.payload';

export class SubscriptionCancelledEvent extends BaseEvent<SubscriptionCancelledPayload> {
  eventType = EventNames.SubscriptionCancelled;
}
