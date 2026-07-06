import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { UserPasswordResetRequestedPayload } from './user-password-reset-requested.payload';

export class UserPasswordResetRequestedEvent extends BaseEvent<UserPasswordResetRequestedPayload> {
  eventType = EventNames.UserPasswordResetRequested;
}
