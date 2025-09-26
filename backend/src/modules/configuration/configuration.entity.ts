import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type ConfigType = 'string' | 'number' | 'boolean' | 'json';
export type ConfigCategory = 'ai_limits' | 'system' | 'billing' | 'features';

@Entity('configurations')
export class Configuration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  key: string;

  @Column({ type: 'text' })
  value: string;

  @Column({
    type: 'enum',
    enum: ['string', 'number', 'boolean', 'json'],
  })
  type: ConfigType;

  @Column({
    type: 'enum',
    enum: ['ai_limits', 'system', 'billing', 'features'],
  })
  category: ConfigCategory;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
