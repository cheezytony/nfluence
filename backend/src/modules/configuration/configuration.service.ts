import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { RedisClientType } from 'redis';
import { Repository } from 'typeorm';
import { ConfigCategory, ConfigType, Configuration } from './configuration.entity';

export interface ConfigValue {
  key: string;
  value: string | number | boolean | Record<string, unknown>;
  type: ConfigType;
  category: ConfigCategory;
  description: string;
  isActive: boolean;
}

interface CachedConfigData {
  value: string;
  type: ConfigType;
  category: ConfigCategory;
  description: string;
  isActive: boolean;
}

@Injectable()
export class ConfigurationService {
  private readonly logger = new Logger(ConfigurationService.name);
  private readonly CACHE_TTL = 300; // 5 minutes
  private readonly CACHE_PREFIX = 'config:';

  constructor(
    @InjectRepository(Configuration)
    private readonly configRepository: Repository<Configuration>,
    @Inject('REDIS_CLIENT')
    private readonly redisClient: RedisClientType,
  ) {}

  /**
   * Get a configuration value by key with Redis caching
   */
  async get<T = unknown>(key: string): Promise<T | null> {
    try {
      // Try to get from Redis cache first
      const cachedValue = await this.redisClient.get(`${this.CACHE_PREFIX}${key}`);
      if (cachedValue) {
        const parsed = JSON.parse(cachedValue) as CachedConfigData;
        return this.convertValue(parsed.value, parsed.type) as T;
      }

      // If not in cache, get from database
      const config = await this.configRepository.findOne({
        where: { key, isActive: true },
      });

      if (!config) {
        return null;
      }

      // Cache the value
      await this.setCache(config);

      return this.convertValue(config.value, config.type) as T;
    } catch (error) {
      this.logger.error(`Error getting config ${key}:`, error);
      return null;
    }
  }

  /**
   * Get all configuration values for a category
   */
  async getByCategory(category: ConfigCategory): Promise<Record<string, unknown>> {
    try {
      const configs = await this.configRepository.find({
        where: { category, isActive: true },
      });

      const result: Record<string, unknown> = {};

      for (const config of configs) {
        // Try cache first
        const cachedValue = await this.redisClient.get(`${this.CACHE_PREFIX}${config.key}`);
        if (cachedValue) {
          const parsed = JSON.parse(cachedValue) as CachedConfigData;
          result[config.key] = this.convertValue(parsed.value, parsed.type);
        } else {
          result[config.key] = this.convertValue(config.value, config.type);
          await this.setCache(config);
        }
      }

      return result;
    } catch (error) {
      this.logger.error(`Error getting configs for category ${category}:`, error);
      return {};
    }
  }

  /**
   * Set a configuration value
   */
  async set(
    key: string,
    value: string | number | boolean | Record<string, unknown>,
    type: ConfigType,
    category: ConfigCategory,
    description: string,
  ): Promise<void> {
    try {
      const stringValue = this.serializeValue(value, type);

      let config = await this.configRepository.findOne({ where: { key } });

      if (config) {
        // Update existing
        config.value = stringValue;
        config.type = type;
        config.category = category;
        config.description = description;
        config.isActive = true;
        await this.configRepository.save(config);
      } else {
        // Create new
        config = this.configRepository.create({
          key,
          value: stringValue,
          type,
          category,
          description,
          isActive: true,
        });
        await this.configRepository.save(config);
      }

      // Update cache
      await this.setCache(config);

      this.logger.log(`Configuration ${key} updated`);
    } catch (error) {
      this.logger.error(`Error setting config ${key}:`, error);
      throw error;
    }
  }

  /**
   * Delete a configuration value
   */
  async delete(key: string): Promise<void> {
    try {
      const config = await this.configRepository.findOne({ where: { key } });

      if (config) {
        config.isActive = false;
        await this.configRepository.save(config);

        // Remove from cache
        await this.redisClient.del(`${this.CACHE_PREFIX}${key}`);

        this.logger.log(`Configuration ${key} deleted`);
      }
    } catch (error) {
      this.logger.error(`Error deleting config ${key}:`, error);
      throw error;
    }
  }

  /**
   * Get all configuration values (admin function)
   */
  async getAll(): Promise<ConfigValue[]> {
    try {
      const configs = await this.configRepository.find({
        order: { category: 'ASC', key: 'ASC' },
      });

      return configs.map((config) => ({
        key: config.key,
        value: this.convertValue(config.value, config.type) as
          | string
          | number
          | boolean
          | Record<string, unknown>,
        type: config.type,
        category: config.category,
        description: config.description,
        isActive: config.isActive,
      }));
    } catch (error) {
      this.logger.error('Error getting all configs:', error);
      return [];
    }
  }

  /**
   * Clear all cached configuration values
   */
  async clearCache(): Promise<void> {
    try {
      const keys = await this.redisClient.keys(`${this.CACHE_PREFIX}*`);
      if (keys.length > 0) {
        await this.redisClient.del(keys);
      }
      this.logger.log('Configuration cache cleared');
    } catch (error) {
      this.logger.error('Error clearing config cache:', error);
      throw error;
    }
  }

  /**
   * Refresh cache for a specific key
   */
  async refreshCache(key: string): Promise<void> {
    try {
      const config = await this.configRepository.findOne({
        where: { key, isActive: true },
      });

      if (config) {
        await this.setCache(config);
        this.logger.log(`Cache refreshed for ${key}`);
      }
    } catch (error) {
      this.logger.error(`Error refreshing cache for ${key}:`, error);
      throw error;
    }
  }

  /**
   * Convert string value to appropriate type
   */
  private convertValue(value: string, type: ConfigType): unknown {
    switch (type) {
      case 'string': {
        return value;
      }
      case 'number': {
        const num = Number(value);
        return isNaN(num) ? 0 : num;
      }
      case 'boolean': {
        return value.toLowerCase() === 'true';
      }
      case 'json': {
        try {
          return JSON.parse(value);
        } catch {
          return {};
        }
      }
      default: {
        return value;
      }
    }
  }

  /**
   * Serialize value to string for storage
   */
  private serializeValue(value: unknown, type: ConfigType): string {
    switch (type) {
      case 'string':
        return String(value);
      case 'number':
        return String(Number(value));
      case 'boolean':
        return String(Boolean(value));
      case 'json':
        return JSON.stringify(value);
      default:
        return String(value);
    }
  }

  /**
   * Set cache value with TTL
   */
  private async setCache(config: Configuration): Promise<void> {
    const cacheData = {
      value: config.value,
      type: config.type,
      category: config.category,
      description: config.description,
      isActive: config.isActive,
    };

    await this.redisClient.setEx(
      `${this.CACHE_PREFIX}${config.key}`,
      this.CACHE_TTL,
      JSON.stringify(cacheData),
    );
  }
}
