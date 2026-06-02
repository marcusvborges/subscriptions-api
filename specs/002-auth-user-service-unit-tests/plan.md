# Implementation Plan: AuthService and UserService Unit Tests

**Branch**: `002-auth-user-service-unit-tests` | **Date**: June 2, 2026 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-auth-user-service-unit-tests/spec.md`

## Summary

Create comprehensive unit tests for existing AuthService and UserService to validate authentication flows, token management, and user business rules while improving refactoring safety. Tests will follow established Jest + @nestjs/testing patterns used in existing service tests (PlanService, SubscriptionService), with all dependencies mocked locally within test files and no database access.

## Technical Context

**Language/Version**: TypeScript with Node.js 18+ (NestJS 11.0+)

**Primary Dependencies**: 
- Framework: NestJS 11.0+
- Testing: Jest with @nestjs/testing
- Authentication: JWT service (@nestjs/jwt)
- Hashing: Custom HashService
- Database: TypeORM with PostgreSQL (mocked in tests)

**Storage**: PostgreSQL via TypeORM repositories (mocked during unit tests)

**Testing**: Jest 29+ with @nestjs/testing module, mocked repositories and services

**Target Platform**: Node.js server (Linux/macOS)

**Project Type**: Web-service backend (NestJS REST API)

**Performance Goals**: Test suite completes in under 5 seconds; minimum 90% code coverage for both services

**Constraints**: 
- No real database access during tests (repositories mocked)
- No external HTTP requests (JwtService behavior mocked)
- Tests must be isolated and executable in any order
- No shared test infrastructure folders (mocks inline in spec files)

**Scale/Scope**: Two service test suites (auth.service.spec.ts and user.service.spec.ts) with minimum 3 test cases per public method, 15+ functional requirements covered, 4 user stories addressed

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

✅ **Test-Driven Development**: Unit tests are mandatory for service-layer business logic
- Mocking all repositories and dependencies (JwtService, HashService, UserRepository)
- Focus on business behavior validation from specification
- 90% line coverage target for both services
- Tests execute in under 5 seconds with isolated mocks

✅ **Layered Architecture**: Tests validate business logic at service layer
- Service methods under test delegate to mocked repositories
- No controller-level logic (out of scope)
- Business rules encapsulated in service methods

✅ **Domain Language Precision**: Entity names match official domain (User, RefreshToken)
- No "Customer" terminology
- Precise entity references in test setup

✅ **Service-Centric Business Logic**: All tests focus on service-layer business rules
- Login/logout/refresh token flows
- Email normalization and password hashing
- Token generation and validation
- Error handling and edge cases

## Project Structure

### Documentation (this feature)

```text
specs/002-auth-user-service-unit-tests/
├── plan.md              # This file (implementation plan)
├── spec.md              # Feature specification
├── research.md          # Phase 0 research findings
├── data-model.md        # Phase 1 data model design
├── quickstart.md        # Phase 1 development quickstart
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (repository root)

```text
src/modules/
├── auth/
│   ├── auth.service.ts
│   ├── auth.service.spec.ts      # NEW: comprehensive auth service tests
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   ├── dto/
│   ├── entities/
│   ├── decorators/
│   ├── guards/
│   └── interfaces/
└── user/
    ├── user.service.ts
    ├── user.service.spec.ts      # NEW: comprehensive user service tests
    ├── user.controller.ts
    ├── user.module.ts
    ├── dto/
    ├── entities/
    └── enum/
```

**Structure Decision**: Tests are unit-scoped test files placed alongside service files (auth.service.spec.ts and user.service.spec.ts). No new infrastructure folders are created; all mocks and fixtures remain inline within each spec file following the pattern established in plan.service.spec.ts and subscription.service.spec.ts.

## Complexity Tracking

> **No Constitution violations requiring justification**

All design decisions align with project constitution:
- Unit tests mandatory per TDD principle
- Mocking strategy follows constitution requirement
- No unnecessary abstractions
- Follows established test patterns (PlanService, SubscriptionService)

---

## Design Phase Outputs

### Phase 0: Research ✓

**Output**: [research.md](./research.md)

Research confirms:
- Jest + @nestjs/testing as established framework (preferred pattern)
- Inline mocks within test files (consistent with existing tests)
- No external dependencies; all service mocks local to spec files
- Test data fixtures integrated within spec files
- Coverage strategy targeting 90%+ line coverage

### Phase 1: Design ✓

**Outputs**:
- [data-model.md](./data-model.md) - Entities, relationships, validation rules
- [contracts/auth-service.md](./contracts/auth-service.md) - Public API contracts
- [contracts/user-service.md](./contracts/user-service.md) - Public API contracts
- [quickstart.md](./quickstart.md) - Development guide and test patterns

**Design artifacts document**:
- Entity definitions (User, RefreshToken, JWT Payload)
- Service method signatures and return types
- Business rules and validation constraints
- Test structure and naming patterns
- Coverage requirements and debugging approaches
