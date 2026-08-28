import { Injectable } from '@nestjs/common';
import { DomainEvent } from '../contracts/domain-event.interface';
import { BaseConsumer } from './base.consumer';

@Injectable()
export class AuditConsumer extends BaseConsumer {
  protected readonly queue = this.configService.get('RABBITMQ_AUDIT_QUEUE');
  protected readonly routingKey = '#';
  private readonly processedEvents = new Set<string>();

  protected handle(event: DomainEvent): void {
    if (this.processedEvents.has(event.eventId)) {
      this.logger.log(`[AUDIT] Event already processed: ${event.eventId}`);
      return;
    }

    this.processedEvents.add(event.eventId);

    this.logger.log(`[AUDIT] ${event.eventType}`);
    this.logger.debug(JSON.stringify(event, null, 2));
  }
}
