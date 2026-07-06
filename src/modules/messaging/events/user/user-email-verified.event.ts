import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { UserEmailVerifiedPayload } from './user-email-verified.payload';

export class UserEmailVerifiedEvent extends BaseEvent<UserEmailVerifiedPayload> {
  eventType = EventNames.UserEmailVerified;
}
