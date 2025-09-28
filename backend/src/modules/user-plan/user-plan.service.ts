import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPlan } from './user-plan.entity';
import { User } from '../user/user.entity';
import { Plan } from '../plan/plan.entity';

@Injectable()
export class UserPlanService {
  constructor(
    @InjectRepository(UserPlan)
    private readonly userPlanRepository: Repository<UserPlan>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,
  ) {}

  async getActiveUserPlan(userId: string): Promise<UserPlan> {
    const userPlan = await this.userPlanRepository.findOne({
      where: {
        userId,
        status: 'active',
      },
      relations: ['plan'],
    });

    if (!userPlan) {
      throw new NotFoundException('No active user plan found');
    }

    return userPlan;
  }

  async canUseAIGeneration(userId: string): Promise<boolean> {
    try {
      const userPlan = await this.getActiveUserPlan(userId);
      return userPlan.aiGenerationsUsed < userPlan.aiGenerationsLimit;
    } catch {
      return false;
    }
  }

  async incrementAIGenerationUsage(userId: string): Promise<void> {
    const userPlan = await this.getActiveUserPlan(userId);

    if (userPlan.aiGenerationsUsed >= userPlan.aiGenerationsLimit) {
      throw new BadRequestException('AI generation limit exceeded');
    }

    userPlan.aiGenerationsUsed += 1;
    await this.userPlanRepository.save(userPlan);
  }

  async resetUsageCounters(): Promise<void> {
    // Reset daily usage counters
    await this.userPlanRepository.update(
      {},
      {
        aiGenerationsUsed: 0,
        assetUsage: { images: 0, videos: 0 },
        lastResetAt: new Date(),
      },
    );
  }

  async createUserPlan(userId: string, planId: string): Promise<UserPlan> {
    // Check if user already has an active plan
    const existingPlan = await this.userPlanRepository.findOne({
      where: {
        userId,
        status: 'active',
      },
    });

    if (existingPlan) {
      throw new BadRequestException('User already has an active plan');
    }

    const plan = await this.planRepository.findOne({
      where: { id: planId },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    const userPlan = this.userPlanRepository.create({
      userId,
      planId,
      status: 'trial',
      startedAt: new Date(),
      aiGenerationsUsed: 0,
      aiGenerationsLimit: plan.aiGenerationLimit,
      assetUsage: { images: 0, videos: 0 },
      assetLimits: plan.assetLimits,
      lastResetAt: new Date(),
      autoRenew: false,
    });

    return this.userPlanRepository.save(userPlan);
  }

  async upgradePlan(userId: string, newPlanId: string): Promise<UserPlan> {
    const currentPlan = await this.getActiveUserPlan(userId);
    const newPlan = await this.planRepository.findOne({
      where: { id: newPlanId },
    });

    if (!newPlan) {
      throw new NotFoundException('New plan not found');
    }

    // Update current plan
    currentPlan.planId = newPlanId;
    currentPlan.aiGenerationsLimit = newPlan.aiGenerationLimit;
    currentPlan.assetLimits = newPlan.assetLimits;

    return this.userPlanRepository.save(currentPlan);
  }
}
