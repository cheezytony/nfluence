import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from '../user/user.entity';
import { CampaignMember } from '../campaign-member/campaign-member.entity';
import { Content } from '../content/content.entity';
import { BrandAsset } from '../brand-asset/brand-asset.entity';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  budget: number;

  @Column({
    type: 'enum',
    enum: ['draft', 'active', 'completed', 'cancelled'],
    default: 'draft',
  })
  status: CampaignStatus;

  @Column({ type: 'uuid' })
  createdById: string; // SME

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @OneToMany(() => CampaignMember, (campaignMember) => campaignMember.campaign)
  members: CampaignMember[];

  @OneToMany(() => Content, (content) => content.campaign)
  contents: Content[];

  @ManyToMany(() => BrandAsset)
  @JoinTable({
    name: 'campaign_brand_assets',
    joinColumn: { name: 'campaignId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'brandAssetId', referencedColumnName: 'id' },
  })
  brandAssets: BrandAsset[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
