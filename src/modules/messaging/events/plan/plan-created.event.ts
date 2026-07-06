import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { PlanCreatedPayload } from './plan-created.payload';

export class PlanCreatedEvent extends BaseEvent<PlanCreatedPayload> {
  eventType = EventNames.PlanCreated;
}
