import { randomUUID } from 'crypto';
import { DomainEvent } from './domain-event.interface';

export abstract class BaseEvent<T> implements DomainEvent<T> {
  readonly eventId: string;
  readonly occurredAt: Date;

  abstract readonly eventType: string;

  constructor(public readonly payload: T) {
    this.eventId = randomUUID();
    this.occurredAt = new Date();
  }
}
