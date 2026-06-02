# AuthService Public API Contract

**Date**: June 2, 2026  
**Feature**: [spec.md](../spec.md)

## Service Interface

### login(loginDto: LoginDto)

**Input**:
```typescript
{
  email: string;        // e.g., "user@example.com"
  password: string;     // plaintext password
}
```

**Output (Success - 200)**:
```typescript
{
  accessToken: string;   // JWT access token (15m expiry)
  refreshToken: string;  // JWT refresh token (7d expiry)
  user: {
    id: string;
    email: string;
    role: Role;
  }
}
```

**Output (Error - 401)**:
```typescript
throw new UnauthorizedException('Invalid credentials')
```

**Business Rules**:
- Email normalized (lowercase, trimmed) for lookup
- Password validated against hashed stored password
- New refresh token created and stored (hashed)
- Tokens signed with secret from JwtService

---

### register(registerDto: RegisterDto)

**Input**:
```typescript
{
  fullName: string;
  email: string;
  password: string;
}
```

**Output (Success - 201)**:
```typescript
ResponseUserDto {
  id: string;
  fullName: string;
  email: string;
  role: Role;
}
```

**Output (Error - 409)**:
```typescript
throw new ConflictException('Email already registered.')
```

**Business Rules**:
- Delegates to UserService.create()
- Returns ResponseUserDto (no password)

---

### logout(userId: string)

**Input**:
```typescript
userId: string  // User UUID
```

**Output (Success - 200)**:
```typescript
{
  message: 'User logged out of all devices'
}
```

**Business Rules**:
- Marks all user's refresh tokens as revoked
- Future refresh attempts fail

---

### refreshToken(token: string)

**Input**:
```typescript
token: string  // Refresh token (JWT)
```

**Output (Success - 200)**:
```typescript
{
  accessToken: string;     // New JWT access token
  refreshToken: string;    // New JWT refresh token
  refreshExpires: Date;    // Expiration of new refresh token
}
```

**Output (Error - 401)**:
```typescript
throw new UnauthorizedException('Invalid refresh token')
// Thrown if:
// - No token provided
// - Token not valid JWT
// - User not found
// - Token not found in database
// - Token revoked
// - Token expired
```

**Business Rules**:
- Old refresh token marked as revoked
- New tokens generated and stored
- Token rotation prevents token reuse attacks
