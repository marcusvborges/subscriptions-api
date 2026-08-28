import { forwardRef, Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from './entities/subscription.entity';
import { UserModule } from '../user/user.module';
import { PlansModule } from '../plan/plan.module';
import { MessagingModule } from '../messaging/messagin.module';
import { SubscriptionScheduler } from './subscription.scheduler';

@Module({
  imports: [
    TypeOrmModule.forFeature([Subscription]),
    UserModule,
    forwardRef(() => PlansModule),
    MessagingModule,
  ],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, SubscriptionScheduler],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
