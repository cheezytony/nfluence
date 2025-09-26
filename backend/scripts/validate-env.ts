#!/usr/bin/env tsx

/**
 * Environment validation script
 * Checks if all required environment variables are set
 */

import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const requiredVars = [
  'JWT_SECRET',
  'OPENAI_API_KEY',
  'MAILGUN_API_KEY',
  'MAILGUN_DOMAIN',
  'PAYSTACK_SECRET_KEY',
  'PAYSTACK_PUBLIC_KEY',
];

const optionalVars = [
  'NODE_ENV',
  'PORT',
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'REDIS_HOST',
  'REDIS_PORT',
  'REDIS_PASSWORD',
  'REDIS_DB',
  'MAX_FILE_SIZE',
  'UPLOAD_DIR',
];

console.log('🔍 Validating environment configuration...\n');

let hasErrors = false;

console.log('📋 Required variables:');
requiredVars.forEach((varName) => {
  const value = process.env[varName];
  if (!value) {
    console.log(`❌ ${varName}: MISSING`);
    hasErrors = true;
  } else {
    console.log(`✅ ${varName}: SET`);
  }
});

console.log('\n📋 Optional variables:');
optionalVars.forEach((varName) => {
  const value = process.env[varName];
  if (value) {
    console.log(`✅ ${varName}: ${value}`);
  } else {
    console.log(`⚠️  ${varName}: NOT SET (using default)`);
  }
});

if (hasErrors) {
  console.log('\n❌ Environment validation failed!');
  console.log('\n📝 To fix this:');
  console.log('1. Copy the example environment file:');
  console.log('   cp .env.example .env');
  console.log('2. Edit .env and fill in the required values');
  console.log('3. For development, you can use placeholder values for external services');
  console.log('\n🔗 Required variables that need to be set:');
  requiredVars.forEach((varName) => {
    if (!process.env[varName]) {
      console.log(`   - ${varName}`);
    }
  });
  process.exit(1);
} else {
  console.log('\n✅ Environment validation passed!');
  console.log('🚀 Your application is ready to run!');
}
