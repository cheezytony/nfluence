import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionService } from './subscription.service';
import { SubscriptionController } from './subscription.controller';
import { UserPlan } from '../user-plan/user-plan.entity';
import { Plan } from '../plan/plan.entity';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';
import { MediaAsset } from '../media-asset/media-asset.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserPlan, Plan, User, Campaign, MediaAsset])],
  providers: [SubscriptionService],
  controllers: [SubscriptionController],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
