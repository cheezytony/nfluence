import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ContentPublication } from '../content-publication/content-publication.entity';
import { SocialMediaAccount } from '../social-media-account/social-media-account.entity';

export type PlatformName = 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter';

export interface MediaRequirement {
  maxSize?: number;
  allowedTypes?: string[];
  maxDuration?: number;
  minResolution?: string;
  maxResolution?: string;
}

@Entity('platforms')
export class Platform {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ['youtube', 'instagram', 'tiktok', 'facebook', 'twitter'],
    unique: true,
  })
  name: PlatformName;

  @Column({ type: 'jsonb', default: [] })
  requiredFields: string[];

  @Column({ type: 'jsonb', default: [] })
  optionalFields: string[];

  @Column({ type: 'jsonb', nullable: true })
  mediaRequirements?: MediaRequirement;

  @Column({ type: 'varchar', nullable: true })
  clientId?: string;

  @Column({ type: 'varchar', nullable: true })
  clientSecret?: string;

  @Column({ type: 'varchar', nullable: true })
  redirectUri?: string;

  @OneToMany(() => ContentPublication, (publication) => publication.platform)
  publications: ContentPublication[];

  @OneToMany(() => SocialMediaAccount, (account) => account.platform)
  socialMediaAccounts: SocialMediaAccount[];
}
