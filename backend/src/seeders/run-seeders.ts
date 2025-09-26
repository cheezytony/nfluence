import 'reflect-metadata';
import { AppDataSource } from '../data-source';
import { DatabaseSeeder } from './database.seeder';

async function runSeeders() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    console.log('Database connection established.');

    const seeder = new DatabaseSeeder(AppDataSource);
    await seeder.run();

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error running seeders:', error);
    process.exit(1);
  }
}

void runSeeders();
