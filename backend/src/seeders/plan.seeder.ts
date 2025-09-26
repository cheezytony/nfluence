import { DataSource } from 'typeorm';
import { Plan, UserType, PlanTier } from '../modules/plan/plan.entity';

export class PlanSeeder {
  constructor(private dataSource: DataSource) {}

  async run(): Promise<void> {
    const planRepository = this.dataSource.getRepository(Plan);

    const plans = [
      {
        name: 'Free',
        targetUserType: 'both' as UserType,
        tier: 'free' as PlanTier,
        price: 0,
        aiGenerationLimit: 5,
        assetLimits: {
          images: 10,
          videos: 2,
        },
        features: ['basic_content_generation', 'single_platform_posting', 'basic_analytics'],
        isActive: true,
      },
      {
        name: 'Nfluencer Starter',
        targetUserType: 'nfluencer' as UserType,
        tier: 'premium' as PlanTier,
        price: 990, // $9.90
        aiGenerationLimit: 100,
        assetLimits: {
          images: 100,
          videos: 20,
        },
        features: [
          'advanced_content_generation',
          'multi_platform_posting',
          'content_scheduling',
          'detailed_analytics',
          'brand_collaboration_tools',
          'priority_support',
        ],
        isActive: true,
      },
      {
        name: 'SME Professional',
        targetUserType: 'sme' as UserType,
        tier: 'premium' as PlanTier,
        price: 1990, // $19.90
        aiGenerationLimit: 500,
        assetLimits: {
          images: 500,
          videos: 100,
        },
        features: [
          'advanced_content_generation',
          'multi_platform_posting',
          'content_scheduling',
          'detailed_analytics',
          'campaign_management',
          'team_collaboration',
          'white_label_branding',
          'api_access',
          'priority_support',
        ],
        isActive: true,
      },
      {
        name: 'Enterprise',
        targetUserType: 'both' as UserType,
        tier: 'enterprise' as PlanTier,
        price: 4990, // $49.90
        aiGenerationLimit: 2000,
        assetLimits: {
          images: 2000,
          videos: 500,
        },
        features: [
          'unlimited_content_generation',
          'all_platform_posting',
          'advanced_scheduling',
          'comprehensive_analytics',
          'advanced_campaign_management',
          'unlimited_team_collaboration',
          'custom_branding',
          'full_api_access',
          'dedicated_account_manager',
          'custom_integrations',
        ],
        isActive: true,
      },
    ];

    for (const planData of plans) {
      const existingPlan = await planRepository.findOne({
        where: { name: planData.name },
      });

      if (!existingPlan) {
        const plan = planRepository.create(planData);
        await planRepository.save(plan);
        console.log(`Created plan: ${planData.name}`);
      } else {
        console.log(`Plan already exists: ${planData.name}`);
      }
    }
  }
}
