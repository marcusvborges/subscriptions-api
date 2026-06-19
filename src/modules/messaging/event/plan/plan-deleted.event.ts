import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface PlanDeletedPayload {
  planId: string;
  name: string;
}

export class PlanDeletedEvent extends BaseEvent<PlanDeletedPayload> {
  eventType = EventNames.PlanDeleted;
}
