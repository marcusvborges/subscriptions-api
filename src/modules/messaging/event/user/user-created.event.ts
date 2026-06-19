import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface UserCreatedPayload {
  userId: string;
  email: string;
}

export class UserCreatedEvent extends BaseEvent<UserCreatedPayload> {
  eventType = EventNames.UserCreated;
}
