import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface UserPasswordResetRequestedPayload {
  userId: string;
  email: string;
}

export class UserPasswordResetRequestedEvent extends BaseEvent<UserPasswordResetRequestedPayload> {
  eventType = EventNames.UserPasswordResetRequested;
}
