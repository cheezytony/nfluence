# Nfluence

Influencer Content Management Platform

A full-stack application for managing influencer content creation, campaign collaboration, and multi-platform publishing.

## Tech Stack

- **Backend**: NestJS, TypeScript, TypeORM, PostgreSQL, Redis
- **Frontend**: Vue 3, TypeScript, Pinia, TanStack Query, TailwindCSS
- **Shared**: TypeScript interfaces and utilities
- **Testing**: Jest, Vitest, Playwright

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL (local or Docker)
- Redis (local or Docker)

### Development Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment**:
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **Start databases** (choose one option):

   **Option A: Local services**
   ```bash
   # macOS
   brew install postgresql redis
   brew services start postgresql redis
   ```

   **Option B: Docker services**
   ```bash
   npm run db:up
   ```

4. **Start development servers**:
   ```bash
   npm run dev
   ```

   This will start:
   - Backend API: http://localhost:3000
   - Frontend App: http://localhost:5173

### Alternative Commands

```bash
# Start backend only
npm run dev:backend

# Start frontend only
npm run dev:frontend

# Run tests
npm test

# Build for production
npm run build
```

## Project Structure

```
nfluence/
├── backend/          # NestJS API server
├── frontend/         # Vue.js application
├── shared/           # Shared TypeScript types
├── specs/            # Project specifications
└── scripts/          # Development utilities
```

## Development

See [DEVELOPMENT.md](./DEVELOPMENT.md) for detailed development setup instructions.

## Testing

```bash
# Run all tests
npm test

# Run backend tests
npm run test --workspace=backend

# Run frontend tests
npm run test --workspace=frontend
```

## Building

```bash
# Build all packages
npm run build

# Build specific package
npm run build --workspace=backend
npm run build --workspace=frontend
```

## License

UNLICENSED