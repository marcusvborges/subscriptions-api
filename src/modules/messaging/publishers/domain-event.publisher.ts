import { Injectable, Logger } from '@nestjs/common';
import { DomainEvent } from '../contracts/domain-event.interface';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { TypedConfigService } from '../../config/typed-config.service';

@Injectable()
export class DomainEventPublisherService {
  private readonly logger = new Logger(DomainEventPublisherService.name);

  constructor(
    private readonly rabbitMQService: RabbitMQService,
    private readonly configService: TypedConfigService,
  ) {}

  publish(event: DomainEvent) {
    const channel = this.rabbitMQService.getChannel();

    const exchange = this.configService.get('RABBITMQ_EXCHANGE');

    channel.publish(
      exchange,
      event.eventType,
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
      },
    );

    this.logger.log(`Published event: ${event.eventType}`);
  }
}
