# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Full-stack TypeScript**: `backend/src/`, `frontend/src/`, `shared/types/`
- **Backend (NestJS)**: Controllers, services, entities, DTOs in module-based structure
- **Frontend (Vue.js)**: Components, composables, services, views with TypeScript
- **Testing**: Backend uses Jest, frontend uses Jest + Cypress for E2E
- **Shared Types**: Common TypeScript interfaces in `shared/` package

## Phase 3.1: Setup
- [ ] T001 Create monorepo structure with backend/, frontend/, shared/ directories
- [ ] T002 Initialize NestJS backend with TypeScript, TypeORM, and OpenAPI
- [ ] T003 [P] Initialize Vue.js frontend with TypeScript and Composition API
- [ ] T004 [P] Configure shared types package with TypeScript interfaces
- [ ] T005 [P] Configure project-specific ESLint rules for frontend and backend
- [ ] T006 [P] Configure Prettier, TypeScript strict mode, and code quality tools
- [ ] T007 [P] Setup performance optimization tools (webpack bundle analyzer, Lighthouse CI)

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T008 [P] Contract test POST /api/users in backend/test/users/users.controller.spec.ts
- [ ] T009 [P] Contract test GET /api/users/{id} in backend/test/users/users.controller.spec.ts
- [ ] T010 [P] Integration test user registration in backend/test/e2e/auth.e2e-spec.ts
- [ ] T011 [P] Component test UserForm in frontend/src/components/__tests__/UserForm.spec.ts
- [ ] T012 [P] E2E test user flow in frontend/cypress/e2e/user-management.cy.ts
- [ ] T013 [P] Accessibility test UserForm component (screen reader, keyboard navigation)
- [ ] T014 [P] Performance test API endpoints (query optimization validation)

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T015 [P] User entity in backend/src/users/entities/user.entity.ts (following SOLID principles)
- [ ] T016 [P] UserService CRUD in backend/src/users/users.service.ts (optimized queries, DRY principle)
- [ ] T017 [P] UserController in backend/src/users/users.controller.ts (RESTful, KISS principle)
- [ ] T018 [P] User DTOs in backend/src/users/dto/create-user.dto.ts (type-safe validation)
- [ ] T019 [P] Reusable UserForm component in frontend/src/components/UserForm.vue (accessibility compliant)
- [ ] T020 [P] User API client in frontend/src/services/userApi.ts (optimized with caching)
- [ ] T021 Input validation with class-validator (DRY, reusable validators)
- [ ] T022 Error handling and structured logging (correlation IDs, performance metrics)
- [ ] T023 [P] SEO meta tags and structured data for user-related pages
- [ ] T024 [P] Lazy loading setup for user management routes

## Phase 3.4: Integration
- [ ] T025 TypeORM database connection and optimized migrations
- [ ] T026 JWT authentication guard with performance monitoring
- [ ] T027 API request/response interceptors (logging, caching, optimization)
- [ ] T028 CORS and security headers (helmet) with accessibility considerations
- [ ] T029 OpenAPI documentation generation with performance metrics
- [ ] T030 Code splitting configuration for optimal bundle sizes
- [ ] T031 Database query optimization and indexing

## Phase 3.5: Quality & Performance
- [ ] T032 [P] ESLint rule validation and automatic fixes
- [ ] T033 [P] Accessibility audit using axe-core and manual testing
- [ ] T034 [P] Performance audit using Lighthouse (score >90)
- [ ] T035 [P] SEO validation and structured data testing
- [ ] T036 [P] Code reusability audit (DRY principle validation)
- [ ] T037 Memory leak testing and cleanup validation
- [ ] T038 Bundle size optimization and lazy loading verification

## Phase 3.5: Polish
- [ ] T019 [P] Unit tests for validation in tests/unit/test_validation.py
- [ ] T020 Performance tests (<200ms)
- [ ] T021 [P] Update docs/api.md
- [ ] T022 Remove duplication
- [ ] T023 Run manual-testing.md

## Dependencies
- Tests (T008-T014) before implementation (T015-T024)
- T015 blocks T016, T025
- T026 blocks T028
- Implementation before integration (T025-T031)
- Integration before quality checks (T032-T038)

## Parallel Example
```
# Launch T008-T012 together:
Task: "Contract test POST /api/users in backend/test/users/users.controller.spec.ts"
Task: "Contract test GET /api/users/{id} in backend/test/users/users.controller.spec.ts"
Task: "Integration test registration in backend/test/e2e/auth.e2e-spec.ts"  
Task: "Component test UserForm in frontend/src/components/__tests__/UserForm.spec.ts"
Task: "E2E test user flow in frontend/cypress/e2e/user-management.cy.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task