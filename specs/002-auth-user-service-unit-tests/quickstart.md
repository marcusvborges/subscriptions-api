# Quickstart: AuthService and UserService Unit Tests

**Date**: June 2, 2026  
**Feature**: [spec.md](./spec.md)

## Overview

This guide explains how to develop, run, and maintain unit tests for AuthService and UserService following the established Jest + @nestjs/testing pattern used in existing services.

## Test Files Location

```
src/modules/auth/auth.service.spec.ts       # NEW
src/modules/user/user.service.spec.ts       # NEW
```

## Running Tests

### Run all tests

```bash
npm test
# or
pnpm test
```

### Run specific test suite

```bash
npm test -- auth.service
npm test -- user.service
```

### Run with coverage

```bash
npm test -- --coverage
```

### Run in watch mode

```bash
npm test -- --watch
```

## Test Structure

Each test file follows this pattern (established in existing tests like plan.service.spec.ts):

### 1. Imports

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { User } from '../user/entities/user.entity';
// ... other imports
```

### 2. Mock Factories

Define mock data generators inline in the test file:

```typescript
const createMockUser = (overrides = {}): User => ({
  id: 'user-001',
  fullName: 'John Doe',
  email: 'john@example.com',
  password: 'hashed-password',
  role: Role.USER,
  ...overrides,
});

const createMockRefreshToken = (overrides = {}) => ({
  id: 'token-001',
  token: 'hashed-token',
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  revoked: false,
  userId: 'user-001',
  ...overrides,
});
```

### 3. Test Module Setup (beforeEach)

```typescript
beforeEach(async () => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      AuthService,
      {
        provide: getRepositoryToken(RefreshToken),
        useValue: mockRefreshTokenRepository,
      },
      {
        provide: JwtService,
        useValue: mockJwtService,
      },
      {
        provide: UserService,
        useValue: mockUserService,
      },
      {
        provide: HashService,
        useValue: mockHashService,
      },
    ],
  }).compile();

  service = module.get<AuthService>(AuthService);
});
```

### 4. Mock Definitions

Define mock repositories and services as Jest.Mock records:

```typescript
const mockRefreshTokenRepository: Record<string, jest.Mock> = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockJwtService: Record<string, jest.Mock> = {
  sign: jest.fn(),
  verify: jest.fn(),
};

const mockHashService: Record<string, jest.Mock> = {
  hash: jest.fn(),
  compare: jest.fn(),
};
```

### 5. Test Cases

Write descriptive test cases following this pattern:

```typescript
describe('AuthService', () => {
  describe('login', () => {
    it('should return tokens and user data for valid credentials', async () => {
      // Arrange
      const loginDto = { email: 'john@example.com', password: 'password123' };
      const user = createMockUser();
      
      mockUserService.findByEmailWithPassword.mockResolvedValue(user);
      mockHashService.compare.mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue('token-value');
      mockRefreshTokenRepository.create.mockReturnValue(mockRefreshToken);
      mockRefreshTokenRepository.save.mockResolvedValue(mockRefreshToken);

      // Act
      const result = await service.login(loginDto);

      // Assert
      expect(result).toHaveProperty('accessToken');
      expect(result).toHaveProperty('refreshToken');
      expect(result.user.email).toBe('john@example.com');
      expect(mockRefreshTokenRepository.save).toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      // Arrange
      const loginDto = { email: 'john@example.com', password: 'wrong' };
      mockUserService.findByEmailWithPassword.mockResolvedValue(null);

      // Act & Assert
      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
```

## Test Naming Convention

Follow this pattern for test descriptions:

```typescript
describe('AuthService', () => {
  describe('login', () => {
    it('should [expected behavior] when [condition]', () => {
      // Test implementation
    });
  });
});
```

Examples:
- `should return tokens and user data for valid credentials`
- `should throw UnauthorizedException for invalid credentials`
- `should normalize email before lookup`
- `should hash password before storage`
- `should mark old token revoked on refresh`

## Coverage Requirements

Aim for minimum 90% coverage on both services:

```bash
npm test -- --coverage auth.service user.service
```

Coverage report saved to `coverage/` directory. Check:
- Statements: 90%+
- Branches: 90%+
- Functions: 90%+
- Lines: 90%+

## Key Testing Patterns

### Pattern 1: Happy Path

Test successful operation with valid inputs:

```typescript
it('should create user with normalized email', async () => {
  const dto = { email: '  JOHN@EXAMPLE.COM  ', ... };
  const result = await service.create(dto);
  expect(result.email).toBe('john@example.com');
});
```

### Pattern 2: Error Path

Test error handling with invalid inputs:

```typescript
it('should throw ConflictException for duplicate email', async () => {
  mockUserRepository.findOne.mockResolvedValue(existingUser);
  await expect(service.create(dto)).rejects.toThrow(ConflictException);
});
```

### Pattern 3: Side Effects

Verify service calls dependencies correctly:

```typescript
it('should store refresh token after login', async () => {
  await service.login(validDto);
  expect(mockRefreshTokenRepository.save).toHaveBeenCalledWith(
    expect.objectContaining({ revoked: false })
  );
});
```

### Pattern 4: Data Transformation

Test that data is transformed correctly:

```typescript
it('should exclude password from API response', async () => {
  const result = await service.findOne(userId);
  expect(result).not.toHaveProperty('password');
  expect(result).toHaveProperty('id');
  expect(result).toHaveProperty('email');
});
```

## Minimum Test Cases per Method

Target these numbers as starting point:

- **AuthService.login**: 3-4 tests (valid, invalid credentials, duplicate scenarios)
- **AuthService.register**: 2-3 tests (success, duplicate email)
- **AuthService.logout**: 2 tests (success, verify tokens revoked)
- **AuthService.refreshToken**: 4-5 tests (valid, expired, revoked, invalid token)
- **UserService.create**: 3-4 tests (success, duplicate, email normalization)
- **UserService.findOne**: 2-3 tests (exists, not found, excludes password)
- **UserService.findByEmail**: 2 tests (exists, not found)
- **UserService.findByEmailWithPassword**: 2 tests (exists with password, not found)
- **UserService.update**: 3-4 tests (success, duplicate email on change, email normalization)

**Total**: 23-28 test cases across both suites

## Debugging Tests

### Run single test

```bash
npm test -- auth.service -t "should return tokens"
```

### Enable debug output

```bash
DEBUG=* npm test -- auth.service
```

### Use console.log in tests

Add logging in test to inspect values:

```typescript
it('should debug token generation', async () => {
  const result = await service.login(dto);
  console.log('Result:', JSON.stringify(result, null, 2));
  expect(result.accessToken).toBeDefined();
});
```

## Maintenance

When modifying service code:

1. Update corresponding tests to reflect new behavior
2. Ensure all test cases still pass
3. Maintain 90%+ coverage
4. Run full test suite before committing

```bash
npm test                    # Verify all tests pass
npm test -- --coverage      # Check coverage remains >90%
```

When modifying DTOs or entities:

1. Update mock factories in test files
2. Update test scenarios to match new fields
3. Verify affected tests still pass
