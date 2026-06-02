# Feature Specification: AuthService and UserService Unit Tests

**Feature Branch**: `003-auth-user-service-unit-tests`

**Created**: June 2, 2026

**Status**: Draft

**Input**: User description: "Create unit tests for the existing AuthService and UserService. The goal is to validate authentication flows, token management and user business rules while improving refactoring safety."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprehensive Authentication Flow Testing (Priority: P1)

Developers need comprehensive unit tests for the authentication service to ensure login, registration, token refresh, and logout flows work correctly and safely support future refactoring.

**Why this priority**: Authentication is the foundation of the system. Comprehensive tests prevent security regressions and enable confident refactoring of critical auth logic.

**Independent Test**: Can be fully tested by executing test suites that validate login with valid/invalid credentials, token generation, refresh token rotation, and logout, verifying all return values and side effects are correct.

**Acceptance Scenarios**:

1. **Given** valid email and password, **When** login is called, **Then** access token, refresh token, and user data are returned with correct structure and values
2. **Given** invalid credentials, **When** login is called, **Then** UnauthorizedException is thrown with appropriate message
3. **Given** valid user data, **When** register is called, **Then** new user is created and accessible
4. **Given** valid refresh token, **When** refreshToken is called, **Then** old token is revoked and new tokens are issued
5. **Given** logged-in user, **When** logout is called, **Then** all refresh tokens for user are revoked and future refresh attempts fail
6. **Given** expired refresh token, **When** refreshToken is called, **Then** UnauthorizedException is thrown

---

### User Story 2 - Token Management and Security (Priority: P1)

Developers need tests that validate token generation, validation, rotation, and revocation to prevent token-related security vulnerabilities during refactoring.

**Why this priority**: Token security is critical. Tests ensure refresh token rotation works correctly, revoked tokens cannot be reused, and expired tokens are rejected.

**Independent Test**: Can be fully tested by validating that tokens are generated with correct payloads/expiration, refresh token rotation properly invalidates old tokens, and token validation rejects invalid/expired/revoked tokens.

**Acceptance Scenarios**:

1. **Given** valid JWT payload, **When** tokens are generated, **Then** access token expires in 15 minutes and refresh token expires in 7 days
2. **Given** refresh token request, **When** new tokens are issued, **Then** old refresh token is marked as revoked in database
3. **Given** revoked refresh token, **When** refreshToken is called, **Then** token validation fails and exception is thrown
4. **Given** JWT with modified payload, **When** token is verified, **Then** JWT verification fails or returns invalid data

---

### User Story 3 - User Business Rules and Data Validation (Priority: P1)

Developers need tests that validate user creation, email standardization, password handling, and user data retrieval to ensure business rules are consistently applied.

**Why this priority**: User data integrity is foundational. Tests ensure registration properly validates input, passwords are not exposed in responses, and email standardization is consistent.

**Independent Test**: Can be fully tested by validating that user creation enforces business rules (email normalization, required fields), password handling keeps sensitive data secure, and user retrieval methods return correct subsets of data.

**Acceptance Scenarios**:

1. **Given** email with mixed case and whitespace, **When** user is created, **Then** email is stored normalized (lowercase, trimmed)
2. **Given** user creation request, **When** user is created, **Then** password is hashed before storage
3. **Given** user retrieval request, **When** findByEmailWithPassword is called, **Then** hashed password is included in response only when explicitly requested
4. **Given** user retrieval for display, **When** user data is returned in API response, **Then** password field is excluded
5. **Given** user ID, **When** findOne is called, **Then** correct user is returned or null if not found

---

### User Story 4 - Error Handling and Edge Cases (Priority: P2)

Developers need tests that cover error conditions and edge cases to ensure robust error handling and proper validation.

**Why this priority**: Error handling prevents unexpected failures and data corruption. Tests ensure invalid inputs are rejected gracefully and errors are properly propagated.

**Independent Test**: Can be fully tested by validating that invalid inputs (null, empty, malformed) are rejected, database errors are handled appropriately, and service maintains consistency during partial failures.

**Acceptance Scenarios**:

1. **Given** null or empty refresh token, **When** refreshToken is called, **Then** UnauthorizedException is thrown
2. **Given** non-existent user ID, **When** findOne is called, **Then** returns null or empty result gracefully
3. **Given** database error during token save, **When** login is called, **Then** error is propagated and transaction fails safely
4. **Given** invalid email format in register request, **When** register is called, **Then** validation error is thrown

---

### Edge Cases

- What happens when refresh token database is unavailable during login?
- How does the service handle concurrent token refresh requests from same user?
- What happens when user is deleted but refresh tokens still exist?
- How does system handle tokens created just before expiration time?
- What happens when password hash generation fails during registration?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Unit tests MUST cover all public methods of AuthService including login, register, logout, and refreshToken
- **FR-002**: Unit tests MUST cover all public methods of UserService including create, findOne, findByEmail, and findByEmailWithPassword
- **FR-003**: Tests MUST validate that passwords are properly hashed using HashService before storage
- **FR-004**: Tests MUST verify that email addresses are normalized (lowercase and trimmed) on user creation
- **FR-005**: Tests MUST validate refresh token rotation - old tokens must be revoked when new tokens are issued
- **FR-006**: Tests MUST verify that revoked refresh tokens cannot be reused
- **FR-007**: Tests MUST validate that expired refresh tokens are rejected
- **FR-008**: Tests MUST verify that invalid credentials result in UnauthorizedException
- **FR-009**: Tests MUST validate that logout revokes all user's refresh tokens
- **FR-010**: Tests MUST verify JWT token structure and expiration times (15m for access, 7d for refresh)
- **FR-011**: Tests MUST validate that password fields are excluded from user responses except where explicitly needed
- **FR-012**: Tests MUST cover error scenarios including null inputs, missing data, and database failures
- **FR-013**: Tests MUST use proper mocking of dependencies (UserService, JwtService, HashService, Database)
- **FR-014**: Tests MUST verify database interactions using repository mocks or test doubles
- **FR-015**: Tests MUST include test data fixtures for common scenarios (valid user, valid tokens, etc.)

### Key Entities

- **User**: Represents a user account with email, password (hashed), role, and other metadata
- **RefreshToken**: Represents a stored refresh token with hashed token value, expiration, revocation status, and user association
- **JWT Payload**: Contains user ID, email, and role used for token signing

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: AuthService achieves minimum 90% code coverage with all critical paths tested
- **SC-002**: UserService achieves minimum 90% code coverage with all critical paths tested
- **SC-003**: All public methods of both services have corresponding unit test suites (minimum 3 test cases per method)
- **SC-004**: 100% of error paths and edge cases identified in spec are covered by tests
- **SC-005**: All test suites pass consistently without flakiness or race conditions
- **SC-006**: Tests run in under 5 seconds total execution time
- **SC-007**: Test suite provides sufficient coverage to safely enable future refactoring without regression risk
- **SC-008**: All tests use isolated mocks/fixtures with no external service dependencies

## Assumptions

- AuthService and UserService already exist and are fully functional (tests are for coverage, not to drive implementation)
- Tests will use Jest framework consistent with existing test infrastructure
- HashService, JwtService, and database repositories already exist and can be mocked
- Email normalization (lowercase, trim) is the expected behavior during user creation
- Refresh token database storage and retrieval works as expected (tests will mock this)
- Token expiration times (15m access, 7d refresh) are the defined business rules
- Password fields should never be included in API responses except in specific internal methods like findByEmailWithPassword
- User authentication uses JWT tokens with refresh token rotation pattern
- Concurrent access to refresh tokens is handled at database level (tests validate serial behavior)
