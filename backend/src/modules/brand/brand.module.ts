import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import { Brand } from './brand.entity';
import { User } from '../user/user.entity';
import { BrandAssetModule } from '../brand-asset/brand-asset.module';

@Module({
  imports: [TypeOrmModule.forFeature([Brand, User]), BrandAssetModule],
  controllers: [BrandController],
  providers: [BrandService],
  exports: [BrandService],
})
export class BrandModule {}
