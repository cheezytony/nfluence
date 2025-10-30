import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createClient } from 'redis';
import { AppConfigModule } from '../../config/app-config.module';
import { AppConfigService } from '../../config/app-config.service';
import { Configuration } from './configuration.entity';
import { ConfigurationService } from './configuration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Configuration]), AppConfigModule],
  providers: [
    ConfigurationService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: (configService: AppConfigService) => {
        const redisConfig = configService.redis;
        const client = createClient({
          socket: {
            host: redisConfig.host,
            port: redisConfig.port,
          },
          password: redisConfig.password,
          database: redisConfig.db,
        });
        return client;
      },
      inject: [AppConfigService],
    },
  ],
  exports: [ConfigurationService],
})
export class ConfigurationModule {}
