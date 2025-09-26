import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Content } from '../content/content.entity';
import { Brand } from '../brand/brand.entity';
import { UserPlan } from '../user-plan/user-plan.entity';
import { CampaignMember } from '../campaign-member/campaign-member.entity';
import { SocialMediaAccount } from '../social-media-account/social-media-account.entity';
import { MediaAsset } from '../media-asset/media-asset.entity';

export enum UserRole {
  NFLUENCER = 'nfluencer',
  SME = 'sme',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar', unique: true, length: 30 })
  username: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
  })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToMany(() => Content, (content) => content.createdBy)
  contents: Content[];

  @OneToMany(() => Brand, (brand) => brand.createdBy)
  brands: Brand[];

  @OneToMany(() => UserPlan, (userPlan) => userPlan.user)
  userPlans: UserPlan[];

  @OneToMany(() => CampaignMember, (campaignMember) => campaignMember.user)
  campaignMembers: CampaignMember[];

  @OneToMany(() => SocialMediaAccount, (socialMediaAccount) => socialMediaAccount.user)
  socialMediaAccounts: SocialMediaAccount[];

  @OneToMany(() => MediaAsset, (mediaAsset) => mediaAsset.createdBy)
  mediaAssets: MediaAsset[];
}
