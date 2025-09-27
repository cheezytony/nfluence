import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Content } from './content.entity';
import { ContentService } from './content.service';
import { Campaign } from '../campaign/campaign.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([Content, Campaign]), UserModule],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
