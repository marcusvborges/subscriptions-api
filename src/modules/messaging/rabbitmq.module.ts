import { Module } from '@nestjs/common';
import { DomainEventPublisherService } from './publishers/domain-event.publisher';

@Module({
  providers: [DomainEventPublisherService],
  exports: [DomainEventPublisherService],
})
export class MessagingModule {}
