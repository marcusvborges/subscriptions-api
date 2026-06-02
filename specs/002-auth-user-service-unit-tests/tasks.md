# Tasks: AuthService and UserService Unit Tests

**Input**: Design documents from `/specs/002-auth-user-service-unit-tests/`

**Prerequisites**: plan.md (implementation plan), spec.md (4 user stories), research.md (testing approach), data-model.md (entities), contracts/ (service APIs)

**Tests**: Tests are the primary deliverable for this feature - test tasks are explicitly requested in feature specification and are required for all user stories.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story. All test code goes into two files: `src/modules/auth/auth.service.spec.ts` and `src/modules/user/user.service.spec.ts`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- Auth tests: `src/modules/auth/auth.service.spec.ts`
- User tests: `src/modules/user/user.service.spec.ts`
- No test infrastructure folders (mocks inline in test files)

---

## Phase 1: Setup (Test Infrastructure Review)

**Purpose**: Verify existing test patterns and Jest configuration

- [ ] T001 Review existing test patterns from `src/modules/plan/plan.service.spec.ts` and `src/modules/subscription/subscription.service.spec.ts`
- [ ] T002 Verify Jest configuration in `jest.config.js` and `package.json` supports test execution
- [ ] T003 Verify @nestjs/testing module is installed and available

---

## Phase 2: Foundational (AuthService Test Foundation)

**Purpose**: Create base test structure and mocks for AuthService

**⚠️ CRITICAL**: Must complete before US1-US4 AuthService tests can be implemented

- [ ] T004 Create test file `src/modules/auth/auth.service.spec.ts` with describe block and test module setup
- [ ] T005 Create mock factories for User, RefreshToken, and JWT payload objects in `src/modules/auth/auth.service.spec.ts`
- [ ] T006 Create mock repository objects (RefreshTokenRepository) as Record<string, jest.Mock> in `src/modules/auth/auth.service.spec.ts`
- [ ] T007 Create mock service objects (JwtService, HashService, UserService) in `src/modules/auth/auth.service.spec.ts`
- [ ] T008 Create beforeEach hook to initialize TestingModule and inject AuthService and mocks in `src/modules/auth/auth.service.spec.ts`

---

## Phase 3: Foundational (UserService Test Foundation)

**Purpose**: Create base test structure and mocks for UserService

**⚠️ CRITICAL**: Must complete before US3 UserService tests can be implemented

- [ ] T009 Create test file `src/modules/user/user.service.spec.ts` with describe block and test module setup
- [ ] T010 Create mock factories for User objects with various field combinations in `src/modules/user/user.service.spec.ts`
- [ ] T011 Create mock repository objects (UserRepository) as Record<string, jest.Mock> in `src/modules/user/user.service.spec.ts`
- [ ] T012 Create mock service objects (HashService) in `src/modules/user/user.service.spec.ts`
- [ ] T013 Create beforeEach hook to initialize TestingModule and inject UserService and mocks in `src/modules/user/user.service.spec.ts`

**Checkpoint**: Foundation for both service tests is ready - individual user story tests can now be implemented in parallel

---

## Phase 4: User Story 1 - Comprehensive Authentication Flow Testing (Priority: P1) 🎯 MVP

**Goal**: Create comprehensive test suite for AuthService.login, AuthService.register, AuthService.logout, and basic AuthService.refreshToken to validate authentication flows work correctly

**Independent Test**: Test suite passes verifying login with valid/invalid credentials, registration creates new users, logout revokes tokens, and refresh token rotation works; all mocked dependencies isolated with no database access

### Tests for User Story 1

- [ ] T014 [P] [US1] Test login() with valid credentials in `src/modules/auth/auth.service.spec.ts` - should return accessToken, refreshToken, and user data with correct structure
- [ ] T015 [P] [US1] Test login() with invalid credentials in `src/modules/auth/auth.service.spec.ts` - should throw UnauthorizedException
- [ ] T016 [P] [US1] Test login() normalizes email (lowercase, trimmed) before lookup in `src/modules/auth/auth.service.spec.ts`
- [ ] T017 [P] [US1] Test login() stores hashed refresh token in database in `src/modules/auth/auth.service.spec.ts`
- [ ] T018 [P] [US1] Test register() delegates to UserService.create() in `src/modules/auth/auth.service.spec.ts`
- [ ] T019 [P] [US1] Test register() returns ResponseUserDto without password in `src/modules/auth/auth.service.spec.ts`
- [ ] T020 [P] [US1] Test logout() marks all user's refresh tokens as revoked in `src/modules/auth/auth.service.spec.ts`
- [ ] T021 [P] [US1] Test logout() returns success message in `src/modules/auth/auth.service.spec.ts`
- [ ] T022 [P] [US1] Test refreshToken() with valid token generates new tokens in `src/modules/auth/auth.service.spec.ts`
- [ ] T023 [P] [US1] Test refreshToken() revokes old token on successful refresh in `src/modules/auth/auth.service.spec.ts`

**Checkpoint**: User Story 1 tests complete - AuthService authentication flows are verified and safe for refactoring

---

## Phase 5: User Story 2 - Token Management and Security (Priority: P1)

**Goal**: Create test suite validating token generation with correct expiration times, refresh token rotation prevents reuse, revoked tokens rejected, and token validation rejects invalid/expired tokens

**Independent Test**: Test suite passes verifying access token expires in 15m, refresh token expires in 7d, token rotation properly revokes old tokens, revoked tokens cannot be reused, and expired tokens rejected; all token validation logic tested with mocked JwtService and repository

### Tests for User Story 2

- [ ] T024 [P] [US2] Test generateTokens() creates access token expiring in 15 minutes in `src/modules/auth/auth.service.spec.ts`
- [ ] T025 [P] [US2] Test generateTokens() creates refresh token expiring in 7 days in `src/modules/auth/auth.service.spec.ts`
- [ ] T026 [P] [US2] Test generateTokens() includes user ID, email, and role in access token payload in `src/modules/auth/auth.service.spec.ts`
- [ ] T027 [P] [US2] Test refreshToken() throws UnauthorizedException when token is null or empty in `src/modules/auth/auth.service.spec.ts`
- [ ] T028 [P] [US2] Test refreshToken() throws UnauthorizedException for invalid JWT in `src/modules/auth/auth.service.spec.ts`
- [ ] T029 [P] [US2] Test refreshToken() throws UnauthorizedException when user not found in `src/modules/auth/auth.service.spec.ts`
- [ ] T030 [P] [US2] Test refreshToken() throws UnauthorizedException for revoked token in `src/modules/auth/auth.service.spec.ts`
- [ ] T031 [P] [US2] Test refreshToken() throws UnauthorizedException for expired token in `src/modules/auth/auth.service.spec.ts`
- [ ] T032 [P] [US2] Test findValidToken() returns token only if not revoked and not expired in `src/modules/auth/auth.service.spec.ts`
- [ ] T033 [P] [US2] Test token rotation updates refresh tokens correctly and old token marked revoked in `src/modules/auth/auth.service.spec.ts`

**Checkpoint**: User Story 2 tests complete - Token management and security are verified with comprehensive coverage

---

## Phase 6: User Story 3 - User Business Rules and Data Validation (Priority: P1)

**Goal**: Create test suite validating user creation with email normalization and uniqueness, password hashing, password field handling, and user retrieval methods return correct data subsets

**Independent Test**: Test suite passes verifying email normalization (lowercase, trim), password hashing via HashService, duplicate emails rejected with ConflictException, password excluded from API responses, findByEmailWithPassword includes password while other methods exclude it; all mocked dependencies isolated

### Tests for User Story 3

- [ ] T034 [P] [US3] Test UserService.create() with normalized email (lowercase, trimmed) in `src/modules/user/user.service.spec.ts`
- [ ] T035 [P] [US3] Test UserService.create() throws ConflictException for duplicate email (case-insensitive) in `src/modules/user/user.service.spec.ts`
- [ ] T036 [P] [US3] Test UserService.create() hashes password via HashService before storage in `src/modules/user/user.service.spec.ts`
- [ ] T037 [P] [US3] Test UserService.create() returns ResponseUserDto without password field in `src/modules/user/user.service.spec.ts`
- [ ] T038 [P] [US3] Test UserService.findOne() returns user without password field in `src/modules/user/user.service.spec.ts`
- [ ] T039 [P] [US3] Test UserService.findOne() throws NotFoundException for non-existent user in `src/modules/user/user.service.spec.ts`
- [ ] T040 [P] [US3] Test UserService.findByEmail() returns user without password in `src/modules/user/user.service.spec.ts`
- [ ] T041 [P] [US3] Test UserService.findByEmail() returns undefined for non-existent user in `src/modules/user/user.service.spec.ts`
- [ ] T042 [P] [US3] Test UserService.findByEmailWithPassword() includes hashed password in response in `src/modules/user/user.service.spec.ts`
- [ ] T043 [P] [US3] Test UserService.findByEmailWithPassword() normalizes email (lowercase, trimmed) for lookup in `src/modules/user/user.service.spec.ts`
- [ ] T044 [P] [US3] Test UserService.update() normalizes email if email field changed in `src/modules/user/user.service.spec.ts`
- [ ] T045 [P] [US3] Test UserService.update() throws ConflictException if new email duplicates existing (case-insensitive) in `src/modules/user/user.service.spec.ts`

**Checkpoint**: User Story 3 tests complete - User business rules and data validation are verified

---

## Phase 7: User Story 4 - Error Handling and Edge Cases (Priority: P2)

**Goal**: Create test suite validating error handling for null/empty inputs, database errors during token save, non-existent users, invalid token formats, and edge cases with tokens created near expiration

**Independent Test**: Test suite passes verifying all error conditions properly throw appropriate exceptions, database errors propagate correctly, service maintains consistency during failures, edge cases like near-expired tokens and concurrent operations handled correctly; all error paths verified with mocked dependencies

### Tests for User Story 4

- [ ] T046 [P] [US4] Test refreshToken() handles null token parameter gracefully in `src/modules/auth/auth.service.spec.ts`
- [ ] T046 [P] [US4] Test login() handles database error during token save in `src/modules/auth/auth.service.spec.ts`
- [ ] T047 [P] [US4] Test findValidToken() returns null for token expired exactly at current time in `src/modules/auth/auth.service.spec.ts`
- [ ] T048 [P] [US4] Test findValidToken() handles multiple tokens for same user correctly in `src/modules/auth/auth.service.spec.ts`
- [ ] T049 [P] [US4] Test UserService.create() with all invalid input types in `src/modules/user/user.service.spec.ts`
- [ ] T050 [P] [US4] Test UserService.findOne() handles non-existent user ID gracefully in `src/modules/user/user.service.spec.ts`
- [ ] T051 [P] [US4] Test UserService.update() handles partial updates without requiring all fields in `src/modules/user/user.service.spec.ts`
- [ ] T052 [P] [US4] Test UserService.update() throws NotFoundException if user doesn't exist in `src/modules/user/user.service.spec.ts`
- [ ] T053 [P] [US4] Test login() with user having no refresh tokens stored yet in `src/modules/auth/auth.service.spec.ts`
- [ ] T054 [P] [US4] Test concurrent token refreshes from same user handled sequentially in `src/modules/auth/auth.service.spec.ts`

**Checkpoint**: User Story 4 tests complete - Error handling and edge cases are verified

---

## Phase 8: Code Coverage & Quality Validation

**Purpose**: Verify test coverage meets requirements and all tests pass

- [ ] T055 Run `npm test -- auth.service user.service --coverage` and verify minimum 90% line coverage for both services
- [ ] T056 Verify all test suites pass: `npm test -- auth.service.spec user.service.spec`
- [ ] T057 Verify tests complete in under 5 seconds: `npm test -- auth.service user.service --testTimeout=5000`
- [ ] T058 Verify all public methods of AuthService have corresponding test cases (login, register, logout, refreshToken)
- [ ] T059 Verify all public methods of UserService have corresponding test cases (create, findOne, findByEmail, findByEmailWithPassword, update)
- [ ] T060 Verify no production code was modified (only test files created/updated)

**Checkpoint**: All tests pass with 90%+ coverage - feature implementation complete

---

## Implementation Strategy

### MVP Scope
Start with **User Story 1 (AuthService Authentication Flow)** tasks (T014-T023). This provides core authentication test coverage and immediate value for refactoring safety.

### Incremental Delivery Order
1. **Foundation**: Complete T001-T013 first to establish test infrastructure
2. **MVP**: Implement T014-T023 (US1) for basic auth flow coverage
3. **Security**: Implement T024-T033 (US2) to add token management tests
4. **Data Integrity**: Implement T034-T045 (US3) to add user business rules tests
5. **Robustness**: Implement T046-T054 (US4) to add error handling coverage
6. **Validation**: Complete T055-T060 to verify coverage and quality

### Parallel Opportunities

**Phase 4 (US1)**: All test cases T014-T023 can run in parallel (different test functions within same file)

**Phase 5 (US2)**: All test cases T024-T033 can run in parallel (no dependencies on US1 test implementations)

**Phase 6 (US3)**: All test cases T034-T045 can run in parallel (independent UserService tests)

**Phase 7 (US4)**: All test cases T046-T054 can run in parallel (error path testing)

### Execution Example

```bash
# Run only Phase 4 (US1) tests
npm test -- auth.service -t "should return tokens|should throw UnauthorizedException|should normalize email|should store hashed"

# Run Phases 4-6 together (US1-US3, can execute in parallel)
npm test -- auth.service user.service

# Run with coverage
npm test -- --coverage auth.service user.service

# Watch mode for development
npm test -- --watch auth.service.spec
```

---

## Dependencies & Notes

### Task Dependencies
- Foundation tasks (T001-T013) must complete before any user story tasks
- User Story 1 tasks (T014-T023) can run anytime after foundation
- User Stories 2-4 are independent; can implement in any order after US1

### Testing Best Practices
- Use `createMockUser()` and similar factories for consistent test data
- Mock all external dependencies (repositories, services, JWT)
- Test both happy paths and error paths for each method
- Verify mock calls to ensure side effects are correct
- Keep tests focused on behavior, not implementation details

### No Infrastructure Creation
- All mock objects stay inline in test files
- No shared fixtures or mock factories in separate files
- No new test utility folders
- Mocks defined directly in beforeEach hooks

### Production Code
- Do NOT modify any production code in auth.service.ts or user.service.ts
- Only create or modify spec.ts test files
- Follow existing test patterns from plan.service.spec.ts
