import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserPlan } from './user-plan.entity';
import { User } from '../user/user.entity';
import { Plan } from '../plan/plan.entity';
import { UserPlanService } from './user-plan.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserPlan, User, Plan])],
  providers: [UserPlanService],
  exports: [UserPlanService],
})
export class UserPlanModule {}
