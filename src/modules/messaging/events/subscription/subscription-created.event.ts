import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionCreatedPayload } from './subscription-created.payload';

export class SubscriptionCreatedEvent extends BaseEvent<SubscriptionCreatedPayload> {
  eventType = EventNames.SubscriptionCreated;
}
