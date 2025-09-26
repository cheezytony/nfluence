# Development Setup

This guide explains how to run the Nfluence application in development mode without Docker.

## Prerequisites

Before running the development servers, ensure you have the following services installed and running locally:

### PostgreSQL
```bash
# macOS with Homebrew
brew install postgresql
brew services start postgresql

# Or using Docker (alternative)
docker run --name nfluence-postgres -e POSTGRES_DB=nfluence -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
```

### Redis
```bash
# macOS with Homebrew
brew install redis
brew services start redis

# Or using Docker (alternative)
docker run --name nfluence-redis -p 6379:6379 -d redis:7-alpine
```

### Node.js
- Node.js 20+ (see `engines` in package.json)
- npm or yarn

## Environment Setup

1. Copy the backend environment file:
```bash
cp backend/.env.example backend/.env
```

2. Update the `.env` file with your local database credentials (defaults should work if you followed the installation above).

## Development Commands

### Start All Services
```bash
npm run dev
```

This command will:
1. Check if PostgreSQL and Redis are running
2. Start the backend API server (http://localhost:3000)
3. Start the frontend development server (http://localhost:5173)

### Start Individual Services
```bash
# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend
```

### Database Management
```bash
# Start database services with Docker (alternative to local installation)
npm run db:up

# Stop database services
npm run db:down

# View database logs
npm run db:logs
```

## Service URLs

When running `npm run dev`, the services will be available at:

- **Frontend**: http://localhost:5173 (Vue.js development server)
- **Backend API**: http://localhost:3000 (NestJS API server)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Troubleshooting

### Port Conflicts
If port 5173 is already in use, Vite will automatically use the next available port (5174, 5175, etc.).

### Database Connection Issues
- Ensure PostgreSQL is running: `brew services list | grep postgresql`
- Check database credentials in `backend/.env`
- Verify database exists: `psql -U postgres -d nfluence -c "SELECT version();"`

### Redis Connection Issues
- Ensure Redis is running: `brew services list | grep redis`
- Test connection: `redis-cli ping` (should respond with "PONG")

### Services Not Starting
The `npm run dev` command includes a service check. If services aren't running, it will provide installation instructions.

## Development Workflow

1. Start development servers: `npm run dev`
2. Frontend changes auto-reload via Vite
3. Backend changes auto-reload via NestJS watch mode
4. API endpoints available at http://localhost:3000
5. Frontend available at http://localhost:5173

## Testing

```bash
# Run all tests
npm test

# Run backend tests only
npm run test --workspace=backend

# Run frontend tests only
npm run test --workspace=frontend
```

## Building for Production

```bash
# Build all packages
npm run build

# Build backend only
npm run build --workspace=backend

# Build frontend only
npm run build --workspace=frontend
```