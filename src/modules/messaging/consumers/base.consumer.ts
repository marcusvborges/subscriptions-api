import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { TypedConfigService } from '../../config/typed-config.service';
import { DomainEvent } from '../contracts/domain-event.interface';
import * as amqp from 'amqplib';

@Injectable()
export abstract class BaseConsumer<T = unknown> implements OnModuleInit {
  protected readonly logger = new Logger(this.constructor.name);

  protected abstract readonly queue: string;
  protected abstract readonly routingKey: string;

  constructor(
    protected readonly rabbitMQService: RabbitMQService,
    protected readonly configService: TypedConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const channel = this.rabbitMQService.getChannel();

    const exchange = this.configService.get('RABBITMQ_EXCHANGE');

    const { queue } = await channel.assertQueue(this.queue, {
      durable: true,
    });

    await channel.bindQueue(queue, exchange, this.routingKey);

    await channel.consume(queue, (message) => {
      void this.processMessage(channel, message);
    });

    this.logger.log(`Listening on queue "${queue}" (${this.routingKey})`);
  }

  private async processMessage(
    channel: amqp.Channel,
    message: amqp.ConsumeMessage | null,
  ): Promise<void> {
    if (!message) {
      return;
    }

    try {
      const event = JSON.parse(message.content.toString()) as DomainEvent<T>;

      await this.handle(event);

      channel.ack(message);
    } catch (error) {
      this.logger.error(error);

      channel.nack(message, false, false);
    }
  }

  protected abstract handle(event: DomainEvent<T>): Promise<void> | void;
}
