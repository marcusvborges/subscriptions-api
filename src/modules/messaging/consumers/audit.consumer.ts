import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { TypedConfigService } from '../../config/typed-config.service';
import { DomainEvent } from '../contracts/domain-event.interface';

@Injectable()
export class AuditConsumer implements OnModuleInit {
  private readonly logger = new Logger(AuditConsumer.name);

  constructor(
    private readonly rabbitMQService: RabbitMQService,
    private readonly configService: TypedConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const channel = this.rabbitMQService.getChannel();

    const exchange = this.configService.get('RABBITMQ_EXCHANGE');
    const queueName = this.configService.get('RABBITMQ_AUDIT_QUEUE');

    const { queue } = await channel.assertQueue(queueName, {
      durable: true,
    });

    await channel.bindQueue(queue, exchange, '#');

    await channel.consume(queue, (message) => {
      if (!message) {
        return;
      }

      const event = JSON.parse(message.content.toString()) as DomainEvent;

      this.logger.log(`[AUDIT] ${event.eventType}`);

      this.logger.debug(JSON.stringify(event, null, 2));

      channel.ack(message);
    });
  }
}
