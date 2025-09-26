import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';

export type CampaignMemberStatus = 'invited' | 'accepted' | 'declined';

@Entity('campaign_members')
export class CampaignMember {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  campaignId: string;

  @ManyToOne(() => Campaign, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaignId' })
  campaign: Campaign;

  @Column({ type: 'uuid' })
  userId: string; // Nfluencer

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'enum',
    enum: ['invited', 'accepted', 'declined'],
    default: 'invited',
  })
  status: CampaignMemberStatus;

  @Column({ type: 'timestamp', nullable: true })
  joinedAt?: Date;
}
