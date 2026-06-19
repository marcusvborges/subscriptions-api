import { Injectable, Logger } from '@nestjs/common';
import { DomainEvent } from '../contracts/domain-event.interface';

@Injectable()
export class DomainEventPublisherService {
  private readonly logger = new Logger(DomainEventPublisherService.name);

  async publish(event: DomainEvent): Promise<void> {
    this.logger.log(`Publishing event: ${event.eventType}`);

    console.log(event);
  }
}
