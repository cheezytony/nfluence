import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
} from 'typeorm';
import { Brand } from '../brand/brand.entity';
import { Campaign } from '../campaign/campaign.entity';

export type BrandAssetType = 'logo' | 'template' | 'font' | 'color' | 'image';

@Entity('brand_assets')
export class BrandAsset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({
    type: 'enum',
    enum: ['logo', 'template', 'font', 'color', 'image'],
  })
  type: BrandAssetType;

  @Column({ type: 'varchar' })
  url: string;

  @Column({ type: 'uuid' })
  brandId: string;

  @ManyToOne(() => Brand, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'brandId' })
  brand: Brand;

  @ManyToMany(() => Campaign, (campaign) => campaign.brandAssets)
  campaigns: Campaign[];

  @CreateDateColumn()
  createdAt: Date;
}
