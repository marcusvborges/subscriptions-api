import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface PlanUpdatedPayload {
  planId: string;
  name: string;
}

export class PlanUpdatedEvent extends BaseEvent<PlanUpdatedPayload> {
  eventType = EventNames.PlanUpdated;
}
