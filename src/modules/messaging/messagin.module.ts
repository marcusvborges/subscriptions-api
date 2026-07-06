import { Module } from '@nestjs/common';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { DomainEventPublisherService } from './publishers/domain-event.publisher';
import { AuditConsumer } from './consumers/audit.consumer';

@Module({
  imports: [RabbitMQModule],
  providers: [DomainEventPublisherService, AuditConsumer],
  exports: [DomainEventPublisherService],
})
export class MessagingModule {}
