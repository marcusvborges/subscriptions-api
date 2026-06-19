import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface UserEmailVerifiedPayload {
  userId: string;
  email: string;
}

export class UserEmailVerifiedEvent extends BaseEvent<UserEmailVerifiedPayload> {
  eventType = EventNames.UserEmailVerified;
}
