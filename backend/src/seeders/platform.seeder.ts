import { DataSource } from 'typeorm';
import { Platform, PlatformName } from '../modules/platform/platform.entity';

export class PlatformSeeder {
  constructor(private dataSource: DataSource) {}

  async run(): Promise<void> {
    const platformRepository = this.dataSource.getRepository(Platform);

    const platforms: Array<{
      name: PlatformName;
      requiredFields: string[];
      optionalFields: string[];
      mediaRequirements?: any;
    }> = [
      {
        name: 'instagram',
        requiredFields: ['caption'],
        optionalFields: ['hashtags', 'mentions', 'location'],
        mediaRequirements: {
          maxSize: 10000000, // 10MB
          allowedTypes: ['image/jpeg', 'image/png', 'video/mp4'],
          maxDuration: 60,
          minResolution: '320x320',
          maxResolution: '1440x1440',
        },
      },
      {
        name: 'twitter',
        requiredFields: ['text'],
        optionalFields: ['hashtags', 'mentions', 'urls'],
        mediaRequirements: {
          maxSize: 5000000, // 5MB
          allowedTypes: ['image/jpeg', 'image/png', 'video/mp4'],
          maxDuration: 140,
        },
      },
      {
        name: 'tiktok',
        requiredFields: ['description'],
        optionalFields: ['hashtags', 'mentions', 'music'],
        mediaRequirements: {
          maxSize: 100000000, // 100MB
          allowedTypes: ['video/mp4'],
          maxDuration: 180,
          minResolution: '720x1280',
        },
      },
      {
        name: 'youtube',
        requiredFields: ['title', 'description'],
        optionalFields: ['tags', 'thumbnail'],
        mediaRequirements: {
          maxSize: 2000000000, // 2GB
          allowedTypes: ['video/mp4', 'video/avi'],
          maxDuration: 43200, // 12 hours
        },
      },
      {
        name: 'facebook',
        requiredFields: ['message'],
        optionalFields: ['hashtags', 'mentions', 'location'],
        mediaRequirements: {
          maxSize: 1000000000, // 1GB
          allowedTypes: ['image/jpeg', 'image/png', 'video/mp4'],
          maxDuration: 14400, // 4 hours
        },
      },
    ];

    for (const platformData of platforms) {
      const existingPlatform = await platformRepository.findOne({
        where: { name: platformData.name },
      });

      if (!existingPlatform) {
        const platform = platformRepository.create(platformData);
        await platformRepository.save(platform);
        console.log(`Created platform: ${platformData.name}`);
      } else {
        console.log(`Platform already exists: ${platformData.name}`);
      }
    }
  }
}
