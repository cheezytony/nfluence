import { DataSource } from 'typeorm';
import { Configuration } from '../modules/configuration/configuration.entity';

export class ConfigurationSeeder {
  constructor(private dataSource: DataSource) {}

  async run(): Promise<void> {
    const configRepository = this.dataSource.getRepository(Configuration);

    const configurations = [
      {
        key: 'app_name',
        value: 'Nfluence',
        type: 'string' as const,
        category: 'system' as const,
        description: 'Application name',
      },
      {
        key: 'app_version',
        value: '1.0.0',
        type: 'string' as const,
        category: 'system' as const,
        description: 'Application version',
      },
      {
        key: 'max_file_size',
        value: '100000000', // 100MB
        type: 'number' as const,
        category: 'system' as const,
        description: 'Maximum file size for uploads in bytes',
      },
      {
        key: 'supported_image_types',
        value: '["image/jpeg","image/png","image/gif","image/webp"]',
        type: 'json' as const,
        category: 'system' as const,
        description: 'Supported image MIME types',
      },
      {
        key: 'supported_video_types',
        value: '["video/mp4","video/avi","video/mov","video/wmv"]',
        type: 'json' as const,
        category: 'system' as const,
        description: 'Supported video MIME types',
      },
      {
        key: 'ai_generation_timeout',
        value: '300', // 5 minutes
        type: 'number' as const,
        category: 'ai_limits' as const,
        description: 'Timeout for AI content generation in seconds',
      },
      {
        key: 'default_content_languages',
        value: '["en","es","fr","de","it","pt"]',
        type: 'json' as const,
        category: 'system' as const,
        description: 'Default supported languages for content generation',
      },
      {
        key: 'max_campaign_members',
        value: '50',
        type: 'number' as const,
        category: 'system' as const,
        description: 'Maximum number of members per campaign',
      },
      {
        key: 'content_scheduling_lookahead',
        value: '90', // days
        type: 'number' as const,
        category: 'system' as const,
        description: 'How far in advance content can be scheduled',
      },
      {
        key: 'analytics_retention_days',
        value: '365',
        type: 'number' as const,
        category: 'system' as const,
        description: 'How long to retain analytics data',
      },
    ];

    for (const configData of configurations) {
      const existingConfig = await configRepository.findOne({
        where: { key: configData.key },
      });

      if (!existingConfig) {
        const config = configRepository.create(configData);
        await configRepository.save(config);
        console.log(`Created configuration: ${configData.key}`);
      } else {
        console.log(`Configuration already exists: ${configData.key}`);
      }
    }
  }
}
