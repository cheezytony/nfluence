import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Campaign } from './campaign.entity';
import { CampaignMember } from '../campaign-member/campaign-member.entity';
import { User } from '../user/user.entity';
import { CampaignService } from './campaign.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign, CampaignMember, User]), UserModule],
  providers: [CampaignService],
  exports: [CampaignService],
})
export class CampaignModule {}
