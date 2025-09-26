import { DataSource } from 'typeorm';
import { PlatformSeeder } from './platform.seeder';
import { PlanSeeder } from './plan.seeder';
import { ConfigurationSeeder } from './configuration.seeder';

export class DatabaseSeeder {
  constructor(private dataSource: DataSource) {}

  async run(): Promise<void> {
    console.log('Starting database seeding...');

    try {
      // Initialize data source if not already initialized
      if (!this.dataSource.isInitialized) {
        await this.dataSource.initialize();
      }

      // Run seeders in order
      const platformSeeder = new PlatformSeeder(this.dataSource);
      await platformSeeder.run();

      const planSeeder = new PlanSeeder(this.dataSource);
      await planSeeder.run();

      const configSeeder = new ConfigurationSeeder(this.dataSource);
      await configSeeder.run();

      console.log('Database seeding completed successfully!');
    } catch (error) {
      console.error('Error during database seeding:', error);
      throw error;
    }
  }
}
