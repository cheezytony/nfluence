#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Checking development services...\n');

// Check if .env file exists in backend
const envPath = path.join(__dirname, '..', 'backend', '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ Backend .env file not found!');
  console.log('📝 Please copy backend/.env.example to backend/.env and configure your database settings.\n');
  process.exit(1);
}

// Load environment variables
require('dotenv').config({ path: envPath });

const services = [
  {
    name: 'PostgreSQL',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    check: () => {
      try {
        execSync(`nc -z ${process.env.DB_HOST || 'localhost'} ${process.env.DB_PORT || 5432}`, { stdio: 'pipe' });
        return true;
      } catch {
        return false;
      }
    },
    install: 'brew install postgresql && brew services start postgresql'
  },
  {
    name: 'Redis',
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    check: () => {
      try {
        execSync(`nc -z ${process.env.REDIS_HOST || 'localhost'} ${process.env.REDIS_PORT || 6379}`, { stdio: 'pipe' });
        return true;
      } catch {
        return false;
      }
    },
    install: 'brew install redis && brew services start redis'
  }
];

let allServicesRunning = true;

services.forEach(service => {
  const isRunning = service.check();
  if (isRunning) {
    console.log(`✅ ${service.name} is running on ${service.host}:${service.port}`);
  } else {
    console.log(`❌ ${service.name} is not running on ${service.host}:${service.port}`);
    console.log(`   💡 To install and start ${service.name}:`);
    console.log(`      ${service.install}`);
    console.log(`   Or use Docker: npm run db:up\n`);
    allServicesRunning = false;
  }
});

if (!allServicesRunning) {
  console.log('🚫 Some services are not running. Please start them before running the development server.');
  console.log('💡 Alternative: Use Docker services with: npm run db:up\n');
  process.exit(1);
}

console.log('\n🎉 All services are running! Starting development servers...\n');
console.log('📍 Service URLs:');
console.log('   🔵 Backend API: http://localhost:3000');
console.log('   🟢 Frontend App: http://localhost:5173 (or next available port)');
console.log('   🐘 PostgreSQL: localhost:5432');
console.log('   🔴 Redis: localhost:6379\n');
console.log('💡 Press Ctrl+C to stop all services\n');