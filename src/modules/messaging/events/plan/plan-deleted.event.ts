import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { PlanDeletedPayload } from './plan-deleted.payload';

export class PlanDeletedEvent extends BaseEvent<PlanDeletedPayload> {
  eventType = EventNames.PlanDeleted;
}
