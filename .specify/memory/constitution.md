<!--
Sync Impact Report:
- Version change: 1.3.0 → 1.3.1
- Added requirements:
  * Direct API integration requirement for external services (payment, email, social media)
- Templates requiring updates: ✅ updated .specify/templates/plan-template.md
- Follow-up TODOs: None
-->c Impact Report:
- Version change: 1.2.0 → 1.3.0
- Added requirements:
  * Backend Folder Structure requirement in Technology Stack Requirements
- Templates requiring updates: ✅ updated .specify/templates/plan-template.md
- Follow-up TODOs: None
-->

# Nfluence Constitution

## Core Principles

### I. Full-Stack TypeScript First
All code MUST be written in TypeScript with strict type checking enabled. Both frontend and backend share common types and interfaces through a shared types package. Type safety is non-negotiable - no `any` types without explicit justification and temporary TODO comments.

Rationale: Type safety reduces runtime errors, improves developer experience, and enables better refactoring across the full stack.

### II. API-First Architecture
Every feature MUST start with API contract definition using OpenAPI/Swagger specifications. The backend (NestJS) MUST implement the API contract exactly. The frontend (Vue.js) MUST consume the API through generated TypeScript clients. All queries and API endpoints MUST be optimized for performance and follow RESTful principles.

Rationale: API-first ensures frontend-backend alignment, enables parallel development, and provides clear integration contracts with optimal performance.

### III. Test-Driven Development (NON-NEGOTIABLE)
TDD is mandatory: Tests written → User approved → Tests fail → Then implement. Red-Green-Refactor cycle strictly enforced. Backend MUST have unit tests for services and integration tests for controllers. Frontend MUST have component tests and E2E tests for critical user flows.

Rationale: TDD ensures code quality, reduces bugs, and provides living documentation of system behavior.

### IV. Component-Based Frontend with Reusability
Vue.js components MUST be self-contained with clear props interfaces, emit events for parent communication, and use Composition API for complex state management. Components MUST be optimized for reusability throughout entire pages and features. Each component MUST have associated test files and story files for documentation. Code splitting and lazy loading MUST be utilized for speed and memory optimization.

Rationale: Component-based architecture with reusability patterns promotes maintainability, reduces code duplication, and enables independent development while ensuring optimal performance.

### V. Observability & Performance Optimization
All API endpoints MUST include structured logging with correlation IDs. Frontend MUST implement error boundaries and performance monitoring. Database queries MUST be optimized with proper indexing. API response times MUST be under 200ms for 95th percentile. Code splitting and lazy loading MUST be implemented to ensure optimal memory usage and loading speeds.

Rationale: Observability enables quick debugging and performance optimization, ensuring excellent user experience with minimal resource consumption.

### VI. Code Quality & Engineering Principles
All code MUST follow SOLID principles, DRY (Don't Repeat Yourself), and KISS (Keep It Simple, Stupid). Project-specific ESLint configurations MUST be enforced for both frontend and backend. Code MUST be efficient, maintainable, and follow established design patterns. Complexity MUST be justified and documented.

Rationale: Following engineering principles ensures maintainable, scalable, and reliable code that reduces technical debt and improves team productivity.

### VII. Web Standards & Accessibility
All pages MUST follow SEO best practices and accessibility guidelines (WCAG 2.1 AA minimum). Components and pages MUST be semantic, keyboard navigable, and screen reader compatible. Meta tags, structured data, and proper heading hierarchy are mandatory for all public pages.

Rationale: Adherence to web standards ensures the application is accessible to all users and discoverable by search engines, maximizing reach and compliance.

### VIII. Minimal Dependencies
All third-party dependencies MUST be carefully evaluated and minimized. Utility libraries like lodash MUST be avoided - all functionality they provide can be implemented with simple, minimal JavaScript/TypeScript code. For external API integrations (payment processors, email services, social media platforms), direct HTTP API calls MUST be used instead of installing vendor-specific SDK packages to maintain minimal dependencies and full control over implementation. Each dependency MUST serve a critical purpose and have no lightweight alternatives. Bundle size and dependency tree MUST be regularly audited and optimized.

Rationale: Minimal dependencies reduce bundle size, improve loading performance, eliminate security vulnerabilities from unused code, and maintain full control over implementation details. Direct API integrations ensure we only depend on HTTP clients rather than heavy SDKs.

## Technology Stack Requirements

**Backend Framework**: NestJS with Express adapter (minimal additional dependencies)
**Frontend Framework**: Vue 3 with Composition API and TypeScript (no additional utility libraries)
**Database**: PostgreSQL with TypeORM for data modeling
**Testing**: Jest for unit tests, Supertest for API integration tests, Cypress for E2E tests
**API Documentation**: OpenAPI 3.0 with Swagger UI
**Type Sharing**: Shared TypeScript interfaces in dedicated package
**Package Manager**: npm with workspace configuration for monorepo structure
**Backend Folder Structure**: All NestJS modules MUST be grouped in a `/modules` folder inside the source directory, extending the default NestJS structure for better organization

All dependencies MUST be explicitly declared with exact versions. Breaking changes MUST follow semantic versioning with migration guides. Utility libraries like lodash, moment.js, or similar MUST be avoided - all functionality can be implemented with native JavaScript/TypeScript.

## Code Quality Standards

**ESLint Configuration**: Project-specific ESLint rules MUST be enforced for both frontend and backend with automatic fixes in CI/CD
**Code Formatting**: Prettier MUST be configured with consistent rules across all projects
**Code Reviews**: All code MUST be reviewed for adherence to SOLID, DRY, and KISS principles
**Performance Auditing**: Regular performance audits MUST be conducted using Lighthouse and other profiling tools
**Dependency Auditing**: Bundle size and dependency tree MUST be regularly audited. Each dependency MUST be justified and have no lightweight alternatives
**Query Optimization**: All database queries MUST be analyzed for performance and optimized with proper indexing

## Performance Optimization

**Frontend Performance**: Code splitting, lazy loading, and tree shaking MUST be implemented for all routes and heavy components
**Backend Performance**: API endpoints MUST be optimized with caching strategies, efficient queries, and proper HTTP status codes
**Memory Management**: Memory leaks MUST be prevented through proper cleanup of subscriptions, timers, and event listeners
**Bundle Size**: JavaScript bundles MUST be monitored and kept under reasonable size limits with appropriate chunking strategies

## Development Workflow

**Code Review**: All PRs require approval from at least one other developer and automated checks (tests, linting, type checking, accessibility testing)
**Testing Gates**: All tests MUST pass before merging. Coverage MUST be maintained above 80% for both frontend and backend
**Accessibility Testing**: All UI changes MUST pass automated accessibility tests and manual screen reader testing
**SEO Validation**: All public pages MUST be validated for SEO compliance including meta tags, structured data, and performance metrics
**API Changes**: Breaking API changes require version bumping and deprecation notices for existing endpoints
**Deployment**: Staging environment MUST mirror production. All deployments go through staging first
**Documentation**: README files MUST be updated with any architectural changes. API documentation generates automatically from OpenAPI specs

## Governance

This constitution supersedes all other development practices. All PRs and code reviews MUST verify compliance with these principles. Any complexity or deviation MUST be explicitly justified in PR descriptions.

Amendments require team consensus, documentation of reasoning, and update of all dependent templates and guidelines. Constitution violations halt implementation until resolved.

**Version**: 1.3.1 | **Ratified**: 2025-09-26 | **Last Amended**: 2025-09-26