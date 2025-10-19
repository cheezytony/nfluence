import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SocialMediaAccount } from '../social-media-account/social-media-account.entity';
import { Platform, PlatformName } from '../platform/platform.entity';
import { User } from '../user/user.entity';

@Injectable()
export class SocialMediaService {
  constructor(
    @InjectRepository(SocialMediaAccount)
    private readonly socialMediaAccountRepo: Repository<SocialMediaAccount>,
    @InjectRepository(Platform)
    private readonly platformRepo: Repository<Platform>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  /**
   * Initiate OAuth flow for a platform
   */
  async initiateOAuth(userId: string, platformName: string): Promise<string> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const platform = await this.platformRepo.findOne({
      where: { name: platformName as PlatformName },
    });
    if (!platform) throw new NotFoundException('Platform not found');

    if (!platform.clientId || !platform.redirectUri) {
      throw new NotFoundException('Platform OAuth configuration not set up');
    }

    // Generate OAuth authorization URL
    // This is a placeholder - in real implementation, use platform-specific OAuth URLs
    const authUrl = `https://${platformName}.com/oauth/authorize?client_id=${platform.clientId}&redirect_uri=${encodeURIComponent(platform.redirectUri)}&scope=read,write&state=${userId}`;

    return authUrl;
  }

  /**
   * Handle OAuth callback and create/update account
   */
  async handleOAuthCallback(
    userId: string,
    platformName: string,
    code: string,
  ): Promise<SocialMediaAccount> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const platform = await this.platformRepo.findOne({
      where: { name: platformName as PlatformName },
    });
    if (!platform) throw new NotFoundException('Platform not found');

    // Exchange code for tokens - placeholder
    const tokens = await this.exchangeCodeForTokens(platform, code);

    // Get account info from platform - placeholder
    const accountInfo = await this.getAccountInfo(platform, tokens.accessToken);

    // Check if account already exists
    let account = await this.socialMediaAccountRepo.findOne({
      where: { user: { id: userId }, platform: { id: platform.id } },
    });

    if (account) {
      // Update existing
      account.accessToken = tokens.accessToken;
      account.refreshToken = tokens.refreshToken;
      account.tokenExpiresAt = tokens.expiresAt;
      account.accountId = accountInfo.id;
      account.accountName = accountInfo.name;
      account.lastVerifiedAt = new Date();
    } else {
      // Create new
      account = this.socialMediaAccountRepo.create({
        user,
        platform,
        accountId: accountInfo.id,
        accountName: accountInfo.name,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        tokenExpiresAt: tokens.expiresAt,
        isActive: true,
        lastVerifiedAt: new Date(),
      });
    }

    return this.socialMediaAccountRepo.save(account);
  }

  /**
   * Get connected accounts for user
   */
  async getConnectedAccounts(userId: string): Promise<SocialMediaAccount[]> {
    return this.socialMediaAccountRepo.find({
      where: { user: { id: userId }, isActive: true },
      relations: ['platform'],
    });
  }

  /**
   * Disconnect account
   */
  async disconnectAccount(userId: string, accountId: string): Promise<void> {
    const account = await this.socialMediaAccountRepo.findOne({
      where: { id: accountId, user: { id: userId } },
    });
    if (!account) throw new NotFoundException('Account not found');

    account.isActive = false;
    await this.socialMediaAccountRepo.save(account);
  }

  /**
   * Placeholder: Exchange authorization code for access tokens
   */
  private async exchangeCodeForTokens(
    platform: Platform,
    code: string,
  ): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresAt?: Date;
  }> {
    // TODO: Implement platform-specific token exchange
    // For now, return mock tokens
    return {
      accessToken: 'mock_access_token_' + code,
      refreshToken: 'mock_refresh_token_' + code,
      expiresAt: new Date(Date.now() + 3600000), // 1 hour
    };
  }

  /**
   * Placeholder: Get account info from platform
   */
  private async getAccountInfo(
    platform: Platform,
    accessToken: string,
  ): Promise<{
    id: string;
    name: string;
  }> {
    // TODO: Implement platform-specific API calls
    // For now, return mock data
    return {
      id: 'mock_account_id',
      name: 'Mock Account',
    };
  }
}
