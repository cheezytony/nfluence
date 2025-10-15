import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandAssetService } from './brand-asset.service';
import { BrandAssetController } from './brand-asset.controller';
import { BrandAsset } from './brand-asset.entity';
import { Brand } from '../brand/brand.entity';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BrandAsset, Brand, User, Campaign])],
  controllers: [BrandAssetController],
  providers: [BrandAssetService],
  exports: [BrandAssetService],
})
export class BrandAssetModule {}
