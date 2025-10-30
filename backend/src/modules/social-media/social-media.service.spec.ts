import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SocialMediaService } from './social-media.service';
import { SocialMediaAccount } from '../social-media-account/social-media-account.entity';
import { Platform } from '../platform/platform.entity';
import { User } from '../user/user.entity';

describe('SocialMediaService', () => {
  let service: SocialMediaService;
  let socialMediaAccountRepo: Repository<SocialMediaAccount>;
  let platformRepo: Repository<Platform>;
  let userRepo: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SocialMediaService,
        {
          provide: getRepositoryToken(User),
          useValue: { findOne: jest.fn() },
        },
        { provide: getRepositoryToken(Platform), useValue: { findOne: jest.fn() } },
        {
          provide: getRepositoryToken(SocialMediaAccount),
          useValue: { findOne: jest.fn(), create: jest.fn(), save: jest.fn(), find: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<SocialMediaService>(SocialMediaService);
    userRepo = module.get<Repository<User>>(getRepositoryToken(User));
    platformRepo = module.get<Repository<Platform>>(getRepositoryToken(Platform));
    socialMediaAccountRepo = module.get<Repository<SocialMediaAccount>>(
      getRepositoryToken(SocialMediaAccount),
    );
  });

  it('throws when user not found in initiateOAuth', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(service.initiateOAuth('u1', 'twitter')).rejects.toThrow('User not found');
  });

  it('throws when platform not found in initiateOAuth', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue({ id: 'u1' });
    (platformRepo.findOne as jest.Mock).mockResolvedValue(null);

    await expect(service.initiateOAuth('u1', 'twitter')).rejects.toThrow('Platform not found');
  });

  it('returns auth URL when happy path', async () => {
    (userRepo.findOne as jest.Mock).mockResolvedValue({ id: 'u1' });
    (platformRepo.findOne as jest.Mock).mockResolvedValue({
      id: 'p1',
      name: 'twitter',
      clientId: 'client123',
      redirectUri: 'http://localhost/callback',
    });

    const url = await service.initiateOAuth('u1', 'twitter');
    expect(url).toContain('twitter.com/oauth/authorize');
    expect(url).toContain('client_id=client123');
  });
});
