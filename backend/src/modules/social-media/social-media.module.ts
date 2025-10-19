import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SocialMediaService } from './social-media.service';
import { SocialMediaAccount } from '../social-media-account/social-media-account.entity';
import { Platform } from '../platform/platform.entity';
import { User } from '../user/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SocialMediaAccount, Platform, User])],
  providers: [SocialMediaService],
  exports: [SocialMediaService],
})
export class SocialMediaModule {}
