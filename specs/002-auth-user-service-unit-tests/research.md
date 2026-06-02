# Research: AuthService and UserService Unit Testing

**Date**: June 2, 2026  
**Feature**: [spec.md](./spec.md)

## Testing Framework & Patterns

### Decision: Jest with @nestjs/testing

**Rationale**: 
- Jest is already established in the project (confirmed in package.json and existing test infrastructure)
- @nestjs/testing provides official NestJS test utilities (TestingModule, Test runner)
- Existing services (PlanService, SubscriptionService) use identical pattern
- Minimal setup overhead; consistent with codebase conventions

**Alternatives considered**:
- Vitest: Would require migration of existing tests; not justified for consistency goal
- Mocha: Less integrated with NestJS; lacks built-in mocking capabilities
- Others: Unnecessary given Jest/NestJS already established

### Decision: Inline Mocks Within Test Files

**Rationale**:
- Existing test suites (plan.service.spec.ts, subscription.service.spec.ts) use inline mock factories
- Improves test readability and reduces test file navigation
- Per user requirement: "Keep mocks inside each spec file"
- Per user requirement: "Do not create test infrastructure folders"

**Alternatives considered**:
- Centralized test fixtures (test/fixtures): Violates user requirement and project convention
- Mock factories in shared folder: Adds unnecessary indirection; reduces test clarity
- Auto-mocking libraries: Adds magic; reduces explicit control over mock behavior

### Decision: Mock Repositories and Dependencies Locally

**Rationale**:
- Constituting principle: "Mocking Requirements - Unit tests MUST mock all repositories and external dependencies; NO database connections allowed"
- Existing tests mock TypeORM repositories using `getRepositoryToken`
- JwtService, HashService dependencies mocked as Record<string, jest.Mock>
- Services tested in isolation from actual data persistence

**Alternatives considered**:
- In-memory database: Violates constitution; adds complexity and test execution time
- Test database: Would require migrations, setup/teardown; violates "no database access" requirement
- Partial mocking: Would create test flakiness; violates consistency principle

## Test Scenarios & Coverage Strategy

### AuthService Test Coverage

**Public Methods**:
- `login(loginDto)`: Validate credentials, generate tokens, store refresh token
- `register(registerDto)`: Delegate to UserService
- `logout(userId)`: Revoke all user refresh tokens
- `refreshToken(token)`: Validate existing token, rotate tokens, revoke old

**Critical Paths**:
- Happy path: valid inputs, successful operations
- Error paths: invalid credentials, missing data, expired tokens, revoked tokens
- Token rotation: old token properly revoked on refresh
- Email normalization: consistent case normalization during login

### UserService Test Coverage

**Public Methods**:
- `create(createUserDto)`: Validate email uniqueness, normalize email, hash password
- `findOne(id)`: Return user without password
- `findByEmail(email)`: Return user without password
- `findByEmailWithPassword(email)`: Return user including hashed password (internal use)
- `update(id, updateUserDto)`: Update user with email uniqueness check

**Critical Paths**:
- Email normalization: lowercase and trim consistently
- Password hashing: passwords never stored in plaintext
- Conflict detection: duplicate emails rejected
- Password exclusion: API responses exclude password field

## Test Data Fixtures

### User Fixtures

```typescript
// Valid user with standard fields
{
  id: 'user-001',
  fullName: 'John Doe',
  email: 'john@example.com',
  password: 'hashed-password-value',
  role: Role.USER
}

// Valid user with email variations (for normalization testing)
{
  email: 'JOHN@EXAMPLE.COM',     // uppercase
  email: '  john@example.com  ', // whitespace
}
```

### Token Fixtures

```typescript
// Valid JWT access token
{
  sub: 'user-001',
  email: 'john@example.com',
  role: Role.USER,
  iat: 1686312000,
  exp: 1686312900  // 15 minutes
}

// Valid JWT refresh token
{
  sub: 'user-001',
  iat: 1686312000,
  exp: 1693758000  // 7 days
}

// Revoked refresh token (in database)
{
  token: 'hashed-token-value',
  expiresAt: Future date,
  revoked: true,
  userId: 'user-001'
}

// Expired refresh token
{
  token: 'hashed-token-value',
  expiresAt: Past date,
  revoked: false,
  userId: 'user-001'
}
```

## Dependencies & Interfaces

### AuthService Dependencies (to mock)

- `RefreshTokenRepository`: TypeORM repository
  - Methods: `create()`, `save()`, `find()`, `createQueryBuilder()`
  
- `JwtService`: @nestjs/jwt service
  - Methods: `sign()`, `verify()`
  
- `UserService`: Custom service
  - Methods: `findByEmailWithPassword()`, `findOne()`
  
- `HashService`: Custom service
  - Methods: `hash()`, `compare()`

### UserService Dependencies (to mock)

- `UserRepository`: TypeORM repository
  - Methods: `create()`, `save()`, `findOne()`, `createQueryBuilder()`
  
- `HashService`: Custom service
  - Methods: `hash()`

## Testing Best Practices Applied

1. **Isolation**: Each test mocks all external dependencies; no cross-test state
2. **Independence**: Tests executable in any order without shared setup
3. **Clarity**: Mock factories create readable test data (createMockUser, createMockToken)
4. **Coverage**: Both happy paths and error conditions tested
5. **Performance**: No I/O operations; tests complete in milliseconds
6. **Maintainability**: Test structure mirrors service structure; easy to locate tests for specific behaviors
