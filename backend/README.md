# Nfluence Backend

Backend API for the Nfluence Influencer Content Management Platform built with NestJS, TypeScript, PostgreSQL, and Redis.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **Database**: PostgreSQL with TypeORM for data persistence
- **Caching & Queues**: Redis for caching and background job processing
- **API Documentation**: OpenAPI/Swagger documentation
- **Validation**: Class-validator for request validation
- **Serialization**: Class-transformer for response serialization

## Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- npm or yarn

## Setup

### 1. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

For development, a `.env` file with placeholder values has been created. **Remember to update these values for production!**

### 2. Validate Environment

Check that all required environment variables are set:

```bash
npm run validate:env
```

### 2. Validate Environment

Check that all required environment variables are set:

```bash
npm run validate:env
```

### 3. Database Setup

Start PostgreSQL and Redis using Docker:

```bash
# From project root
npm run db:up
```

Or manually:

```bash
docker-compose up -d postgres redis
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Database Migration

Run database migrations:

```bash
npm run db:run
```

## Development

### Start the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production build
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

### API Documentation

Swagger documentation is available at `http://localhost:3000/api`

## Database Commands

```bash
# Create a new migration
npm run db:create src/migrations/MigrationName

# Generate migration from entity changes
npm run db:generate src/migrations/MigrationName

# Run migrations
npm run db:run

# Revert last migration
npm run db:revert

# Drop schema
npm run db:drop

# Sync schema (development only)
npm run db:sync
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Project Structure

```
src/
├── main.ts                 # Application entry point
├── data-source.ts          # TypeORM data source configuration
├── modules/                # Feature modules
│   └── app/               # Main application module
├── migrations/            # Database migrations
└── common/                # Shared utilities
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_USERNAME` | PostgreSQL username | postgres |
| `DB_PASSWORD` | PostgreSQL password | password |
| `DB_DATABASE` | PostgreSQL database name | nfluence |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `REDIS_PASSWORD` | Redis password | (empty) |
| `JWT_SECRET` | JWT signing secret | (required) |
| `PORT` | Application port | 3000 |

## License

UNLICENSED
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
