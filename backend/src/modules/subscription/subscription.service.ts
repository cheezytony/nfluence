import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPlan } from '../user-plan/user-plan.entity';
import { Plan } from '../plan/plan.entity';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';
import { MediaAsset } from '../media-asset/media-asset.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

@Injectable()
export class SubscriptionService {
  constructor(
    @InjectRepository(UserPlan)
    private readonly userPlanRepo: Repository<UserPlan>,
    @InjectRepository(Plan)
    private readonly planRepo: Repository<Plan>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Campaign)
    private readonly campaignRepo: Repository<Campaign>,
    @InjectRepository(MediaAsset)
    private readonly mediaAssetRepo: Repository<MediaAsset>,
  ) {}

  async subscribeUser(userId: string, dto: CreateSubscriptionDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const plan = await this.planRepo.findOne({ where: { id: dto.planId } });
    if (!plan) throw new NotFoundException('Plan not found');

    // prevent duplicate active subscriptions
    const existing = await this.userPlanRepo.findOne({
      where: { user: { id: userId }, status: 'active' },
    });
    if (existing) throw new ConflictException('User already has an active subscription');

    const userPlan = this.userPlanRepo.create({
      user,
      plan,
      status: 'active',
      startedAt: new Date(),
      autoRenew: dto.autoRenew ?? true,
      providerSubscriptionId: dto.paymentMethodId ?? null,
    } as Partial<UserPlan>);

    await this.enforcePlanLimits(user.id, plan);

    return this.userPlanRepo.save(userPlan);
  }

  async cancelSubscription(userId: string, subscriptionId: string) {
    const userPlan = await this.userPlanRepo.findOne({
      where: { id: subscriptionId },
      relations: ['user'],
    });
    if (!userPlan) throw new NotFoundException('Subscription not found');
    if (userPlan.user.id !== userId) throw new ConflictException('Not authorized');

    userPlan.status = 'cancelled';

    return this.userPlanRepo.save(userPlan);
  }

  async changePlan(userId: string, subscriptionId: string, newPlanId: string) {
    const userPlan = await this.userPlanRepo.findOne({
      where: { id: subscriptionId },
      relations: ['user', 'plan'],
    });
    if (!userPlan) throw new NotFoundException('Subscription not found');
    if (userPlan.user.id !== userId) throw new ConflictException('Not authorized');

    const newPlan = await this.planRepo.findOne({ where: { id: newPlanId } });
    if (!newPlan) throw new NotFoundException('New plan not found');

    // check for downgrades against current usage
    userPlan.plan = newPlan;

    await this.enforcePlanLimits(userId, newPlan);

    return this.userPlanRepo.save(userPlan);
  }

  async listSubscriptions(userId: string) {
    return this.userPlanRepo.find({ where: { user: { id: userId } }, relations: ['plan'] });
  }

  async getSubscription(userId: string, subscriptionId: string) {
    const userPlan = await this.userPlanRepo.findOne({
      where: { id: subscriptionId },
      relations: ['plan', 'user'],
    });
    if (!userPlan) throw new NotFoundException('Subscription not found');
    if (userPlan.user.id !== userId) throw new ConflictException('Not authorized');
    return userPlan;
  }

  /**
   * enforcePlanLimits ensures the user's current usage fits within the given plan limits.
   * Throws ConflictException if usage exceeds limits.
   */
  async enforcePlanLimits(userId: string, plan: Plan) {
    // Get current usage
    const activeUserPlan = await this.userPlanRepo.findOne({
      where: { user: { id: userId }, status: 'active' },
    });

    const aiUsage = activeUserPlan?.aiGenerationsUsed ?? 0;
    const assetUsage = activeUserPlan?.assetUsage ?? { images: 0, videos: 0 };

    // Check limits
    if (aiUsage > plan.aiGenerationLimit) {
      throw new ConflictException(
        `AI generation usage (${aiUsage}) exceeds plan limit (${plan.aiGenerationLimit})`,
      );
    }
    if (assetUsage.images > plan.assetLimits.images) {
      throw new ConflictException(
        `Image asset usage (${assetUsage.images}) exceeds plan limit (${plan.assetLimits.images})`,
      );
    }
    if (assetUsage.videos > plan.assetLimits.videos) {
      throw new ConflictException(
        `Video asset usage (${assetUsage.videos}) exceeds plan limit (${plan.assetLimits.videos})`,
      );
    }

    return true;
  }

  /**
   * Handle webhook events from payment providers (stripe, paddle, etc.).
   * This will be wired later when payment providers are integrated.
   */
  async handleProviderWebhook(event: any) {
    // TODO: process incoming provider webhook events (invoice paid, subscription cancelled, etc.)
    return;
  }
}
