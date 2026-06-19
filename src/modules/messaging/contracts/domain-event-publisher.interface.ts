import { DomainEvent } from './domain-event.interface';

export interface DomainEventPublisher {
  publish(event: DomainEvent): Promise<void>;
}
