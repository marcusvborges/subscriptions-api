import { BaseEvent } from '../../contracts/base-event';
import { EventNames } from '../../contracts/event-names';
import { PlanUpdatedPayload } from './plan-updated.payload';

export class PlanUpdatedEvent extends BaseEvent<PlanUpdatedPayload> {
  eventType = EventNames.PlanUpdated;
}
