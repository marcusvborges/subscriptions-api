import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as amqp from 'amqplib';
import { TypedConfigService } from '../../config/typed-config.service';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);

  private connection!: amqp.Connection;
  private channel!: amqp.Channel;

  constructor(private readonly configService: TypedConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.connect();
  }

  private async connect(): Promise<void> {
    const url = this.configService.get('RABBITMQ_URL');

    this.connection = await amqp.connect(url);

    this.channel = await this.connection.createChannel();

    await this.channel.assertExchange(
      this.configService.get('RABBITMQ_EXCHANGE'),
      'topic',
      {
        durable: true,
      },
    );

    this.logger.log('RabbitMQ connected successfully');
  }

  getChannel(): amqp.Channel {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not initialized');
    }

    return this.channel;
  }

  async onModuleDestroy(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }
}
