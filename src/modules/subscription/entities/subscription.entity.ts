import { Entity, ManyToOne, Column } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Plan } from '../../plan/entities/plan.entity';
import { BaseEntity } from '../../database/entities/base.entity';
import { PlanPrice } from '../../plan/entities/plan-price.entity';
import { SubscriptionStatus } from '../enum/subscription-status.enum';

@Entity('subscriptions')
export class Subscription extends BaseEntity {
  @ManyToOne(() => User, (user) => user.subscriptions)
  user!: User;

  @ManyToOne(() => Plan, (plan) => plan.subscriptions)
  plan!: Plan;

  @ManyToOne(() => PlanPrice, { eager: true, nullable: true })
  price!: PlanPrice;

  @Column({ type: 'enum', enum: SubscriptionStatus })
  status!: SubscriptionStatus;

  @Column({ type: 'timestamptz', nullable: true })
  startDate?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  canceledAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  paymentDueAt?: Date | null;
}
