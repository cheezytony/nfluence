#!/usr/bin/env node

/**
 * Root environment validation script
 * Checks environment configuration across all services
 */

const { execSync } = require('child_process');
const path = require('path');

const services = ['backend', 'frontend'];

console.log('🔍 Validating environment configuration across all services...\n');

let allValid = true;

services.forEach(service => {
  const servicePath = path.join(__dirname, service);

  try {
    console.log(`📋 Checking ${service}...`);
    if (service === 'backend') {
      // Check if .env file exists for backend
      const fs = require('fs');
      const envPath = path.join(servicePath, '.env');
      const envExamplePath = path.join(servicePath, '.env.example');

      if (fs.existsSync(envExamplePath)) {
        if (fs.existsSync(envPath)) {
          console.log(`✅ ${service}: .env file exists`);
          // Try to run the validation script directly
          try {
            execSync('npx tsx scripts/validate-env.ts', {
              cwd: servicePath,
              stdio: 'inherit'
            });
          } catch (validationError) {
            console.log(`⚠️  ${service}: .env exists but validation failed`);
            throw validationError;
          }
        } else {
          console.log(`❌ ${service}: .env file missing (copy from .env.example)`);
          throw new Error('.env file missing');
        }
      }
    } else {
      // For frontend, just check if .env exists
      const fs = require('fs');
      const envPath = path.join(servicePath, '.env');
      const envExamplePath = path.join(servicePath, '.env.example');

      if (fs.existsSync(envExamplePath)) {
        if (fs.existsSync(envPath)) {
          console.log(`✅ ${service}: .env file exists`);
        } else {
          console.log(`⚠️  ${service}: .env file missing (copy from .env.example)`);
        }
      } else {
        console.log(`ℹ️  ${service}: No environment configuration needed`);
      }
    }
    console.log(`✅ ${service}: OK\n`);
  } catch (error) {
    console.log(`❌ ${service}: FAILED\n`);
    console.log(`Error details: ${error.message}\n`);
    allValid = false;
  }
});

if (allValid) {
  console.log('🎉 All services have valid environment configuration!');
} else {
  console.log('❌ Some services have environment configuration issues.');
  process.exit(1);
}