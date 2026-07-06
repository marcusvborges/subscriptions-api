import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { SubscriptionActivatedPayload } from './subscription-activated.payload';

export class SubscriptionActivatedEvent extends BaseEvent<SubscriptionActivatedPayload> {
  eventType = EventNames.SubscriptionActivated;
}
