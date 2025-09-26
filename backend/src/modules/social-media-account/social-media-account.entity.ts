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
import { Platform } from '../platform/platform.entity';

@Entity('social_media_accounts')
export class SocialMediaAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid' })
  platformId: string;

  @ManyToOne(() => Platform, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'platformId' })
  platform: Platform;

  @Column({ type: 'varchar' })
  accountId: string; // Platform-specific account identifier

  @Column({ type: 'varchar' })
  accountName: string; // Display name/handle

  @Column({ type: 'text' })
  accessToken: string; // Encrypted OAuth access token

  @Column({ type: 'text', nullable: true })
  refreshToken?: string; // Encrypted OAuth refresh token

  @Column({ type: 'timestamp', nullable: true })
  tokenExpiresAt?: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp' })
  lastVerifiedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
