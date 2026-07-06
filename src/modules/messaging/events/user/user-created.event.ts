import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { UserCreatedPayload } from './user-created.payload';

export class UserCreatedEvent extends BaseEvent<UserCreatedPayload> {
  eventType = EventNames.UserCreated;
}
