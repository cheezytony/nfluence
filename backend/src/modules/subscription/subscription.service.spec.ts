import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SubscriptionService } from './subscription.service';
import { UserPlan } from '../user-plan/user-plan.entity';
import { Plan } from '../plan/plan.entity';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';
import { MediaAsset } from '../media-asset/media-asset.entity';

describe('SubscriptionService', () => {
  let service: SubscriptionService;
  let userRepo: Repository<User>;
  let planRepo: Repository<Plan>;
  let userPlanRepo: Repository<UserPlan>;
  let campaignRepo: Repository<Campaign>;
  let mediaAssetRepo: Repository<MediaAsset>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        {
          provide: getRepositoryToken(User),
          useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn(), find: jest.fn() },
        },
        { provide: getRepositoryToken(Plan), useValue: { findOne: jest.fn() } },
        {
          provide: getRepositoryToken(UserPlan),
          useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn(), find: jest.fn() },
        },
        { provide: getRepositoryToken(Campaign), useValue: { count: jest.fn() } },
        { provide: getRepositoryToken(MediaAsset), useValue: { count: jest.fn() } },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
    userRepo = module.get<Repository<User>>(getRepositoryToken(User));
    planRepo = module.get<Repository<Plan>>(getRepositoryToken(Plan));
    userPlanRepo = module.get<Repository<UserPlan>>(getRepositoryToken(UserPlan));
    campaignRepo = module.get<Repository<Campaign>>(getRepositoryToken(Campaign));
    mediaAssetRepo = module.get<Repository<MediaAsset>>(getRepositoryToken(MediaAsset));

    // Mock counts to return 0
    (campaignRepo.count as jest.Mock).mockResolvedValue(0);
    (mediaAssetRepo.count as jest.Mock).mockResolvedValue(0);
  });

  it('throws when user not found', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(service.subscribeUser('u1', { planId: 'p1' } as any)).rejects.toThrow(
      'User not found',
    );
  });

  it('throws when plan not found', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue({ id: 'u1' });
    (planRepo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(service.subscribeUser('u1', { planId: 'p1' } as any)).rejects.toThrow(
      'Plan not found',
    );
  });

  it('throws when user already has active subscription', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue({ id: 'u1' });
    (planRepo.findOne as jest.Mock).mockResolvedValue({ id: 'p1' });
    (userPlanRepo.findOne as jest.Mock).mockResolvedValue({ id: 'existing', active: true });

    await expect(service.subscribeUser('u1', { planId: 'p1' } as any)).rejects.toThrow(
      'User already has an active subscription',
    );
  });

  it('creates subscription when happy path', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue({ id: 'u1' });
    (planRepo.findOne as jest.Mock).mockResolvedValue({
      id: 'p1',
      aiGenerationLimit: 100,
      assetLimits: { images: 10, videos: 5 },
    });
    (userPlanRepo.findOne as jest.Mock).mockResolvedValue(null);
    const created = { id: 'new', user: { id: 'u1' }, plan: { id: 'p1' }, status: 'active' };
    (userPlanRepo.create as jest.Mock).mockReturnValue(created);
    (userPlanRepo.save as jest.Mock).mockResolvedValue(created);

    const res = await service.subscribeUser('u1', { planId: 'p1' } as any);
    expect(res).toEqual(created);
  });
});
