import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Content } from '../content/content.entity';
import { Platform } from '../platform/platform.entity';

export type PublicationStatus = 'pending' | 'published' | 'failed';

@Entity('content_publications')
export class ContentPublication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  contentId: string;

  @ManyToOne(() => Content, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contentId' })
  content: Content;

  @Column({ type: 'uuid' })
  platformId: string;

  @ManyToOne(() => Platform, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'platformId' })
  platform: Platform;

  @Column({ type: 'varchar', nullable: true })
  externalId?: string; // Platform's post ID

  @Column({
    type: 'enum',
    enum: ['pending', 'published', 'failed'],
    default: 'pending',
  })
  status: PublicationStatus;

  @Column({ type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt?: Date;
}
