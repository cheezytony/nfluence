import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type UserType = 'nfluencer' | 'sme' | 'both';
export type PlanTier = 'free' | 'premium' | 'enterprise';

export interface AssetLimits {
  images: number;
  videos: number;
}

@Entity('plans')
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({
    type: 'enum',
    enum: ['nfluencer', 'sme', 'both'],
  })
  targetUserType: UserType;

  @Column({
    type: 'enum',
    enum: ['free', 'premium', 'enterprise'],
  })
  tier: PlanTier;

  @Column({ type: 'int', default: 0 })
  price: number; // Monthly price in cents

  @Column({ type: 'int', default: 0 })
  aiGenerationLimit: number; // Daily AI generation limit

  @Column({ type: 'jsonb' })
  assetLimits: AssetLimits;

  @Column({ type: 'jsonb', default: [] })
  features: string[]; // JSON array of feature flags

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships will be added after all entities are created
}
