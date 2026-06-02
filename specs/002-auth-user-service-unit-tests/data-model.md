# Data Model: AuthService and UserService Unit Tests

**Date**: June 2, 2026  
**Feature**: [spec.md](./spec.md)

## Entities Under Test

### User Entity

**Purpose**: Represents a user account in the system

**Fields**:
- `id`: string (UUID) - unique identifier
- `fullName`: string - user's display name
- `email`: string - unique email address (normalized lowercase + trimmed)
- `password`: string - hashed password (bcrypt or similar)
- `role`: Role enum - user's permission level (USER, ADMIN)
- `createdAt`: Date - record creation timestamp
- `updatedAt`: Date - record last update timestamp

**Validation Rules**:
- Email MUST be unique (case-insensitive)
- Email MUST be normalized to lowercase and trimmed before storage
- Password MUST be hashed before storage (never stored plaintext)
- Role MUST be a valid Role enum value
- fullName MUST be a non-empty string

**State Transitions**:
- Created → Active (on successful registration)
- Active → Updated (on password change, email update, profile updates)
- (Soft delete implied by constitution but not tested in auth/user service scope)

**Business Rules**:
- Users must have unique emails
- Password never exposed in API responses except internal `findByEmailWithPassword`
- API responses should exclude password field via ResponseUserDto

### RefreshToken Entity

**Purpose**: Stores server-side refresh tokens for session management and token rotation

**Fields**:
- `id`: string (UUID) - unique identifier
- `token`: string - hashed refresh token value
- `expiresAt`: Date - token expiration timestamp
- `revoked`: boolean - true if token has been invalidated
- `userId`: string (FK) - references User.id
- `createdAt`: Date - record creation timestamp
- `updatedAt`: Date - record last update timestamp

**Validation Rules**:
- Token MUST be hashed before storage (never stored plaintext)
- ExpiresAt MUST be in future (7 days from creation)
- Revoked defaults to false on creation
- userId MUST reference valid User record

**State Transitions**:
- Created (revoked=false) → Revoked (revoked=true) on token refresh
- Expired (expiresAt < now) → Cannot be reused (revoked check + expiration check)

**Business Rules**:
- When user refreshes token, old token is marked revoked=true
- Expired tokens cannot be reused even if not explicitly revoked
- All user's tokens revoked on logout
- Tokens stored hashed; original tokens never persisted

### JWT Payload

**Purpose**: Data encoded in JWT access token

**Fields**:
- `sub`: string - subject (user ID)
- `email`: string - user's email
- `role`: Role enum - user's role
- `iat`: number - issued at timestamp
- `exp`: number - expiration timestamp (iat + 15 minutes)

**Validation Rules**:
- Access token MUST expire in 15 minutes
- Payload MUST include user ID, email, and role
- Signature MUST be verifiable with JWT secret

**Business Rules**:
- Used for stateless authentication (compared to refresh token which is persisted)
- Should contain minimal information for performance
- Cannot be revoked (stateless); only expires

## Entity Relationships

```
User
  ├─→ RefreshToken (1-to-many)
  ├─→ Subscription (1-to-many) [out of scope for auth tests]
  └─→ Auth (1-to-many) [out of scope for auth tests]

RefreshToken
  └─→ User (many-to-1)

JWT Access Token (generated, not persisted)
  └─→ Contains User info (sub, email, role)
```

## Data Constraints & Validations

### Email Normalization

- Input: `"  JOHN@EXAMPLE.COM  "`
- Processing: `trim().toLowerCase()`
- Output: `"john@example.com"`
- Enforced at: Service layer (UserService.create, UserService.update)

### Password Handling

- Input: plaintext password from DTO
- Processing: `hashService.hash(password)`
- Output: hashed password stored in User.password
- Retrieval: Only `findByEmailWithPassword()` includes password in response
- Exposed: Never in API responses via ResponseUserDto

### Token Expiration

- Access token: `expiresIn: '15m'` (900 seconds)
- Refresh token: `expiresIn: '7d'` (604,800 seconds)
- Database: RefreshToken.expiresAt stored as Date
- Validation: `expiresAt > new Date()` check before reuse

### Uniqueness Constraints

- User.email: Unique per user (case-insensitive comparison)
- Validation: ConflictException if duplicate found
- Checked during: create(), update() when email changes
