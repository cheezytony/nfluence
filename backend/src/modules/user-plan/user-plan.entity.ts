import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';
import { Plan } from '../plan/plan.entity';

export type UserPlanStatus = 'active' | 'expired' | 'cancelled' | 'trial';

export interface AssetUsage {
  images: number;
  videos: number;
}

@Entity('user_plans')
export class UserPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  planId: string;

  @ManyToOne(() => Plan, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @Column({
    type: 'enum',
    enum: ['active', 'expired', 'cancelled', 'trial'],
    default: 'trial',
  })
  status: UserPlanStatus;

  @Column({ type: 'timestamp' })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt?: Date;

  @Column({ type: 'int', default: 0 })
  aiGenerationsUsed: number;

  @Column({ type: 'int', default: 0 })
  aiGenerationsLimit: number;

  @Column({ type: 'jsonb', default: { images: 0, videos: 0 } })
  assetUsage: AssetUsage;

  @Column({ type: 'jsonb', default: { images: 0, videos: 0 } })
  assetLimits: AssetUsage;

  @Column({ type: 'timestamp' })
  lastResetAt: Date;

  @Column({ type: 'boolean', default: false })
  autoRenew: boolean;

  @Column({ type: 'varchar', nullable: true })
  paymentMethodId?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
