import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';

export interface PlanCreatedPayload {
  planId: string;
  name: string;
}

export class PlanCreatedEvent extends BaseEvent<PlanCreatedPayload> {
  eventType = EventNames.PlanCreated;
}
