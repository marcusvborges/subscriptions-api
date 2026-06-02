# UserService Public API Contract

**Date**: June 2, 2026  
**Feature**: [spec.md](../spec.md)

## Service Interface

### create(createUserDto: CreateUserDto)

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
- Email normalized (lowercase, trimmed) before uniqueness check
- Email must be unique (case-insensitive)
- Password hashed before storage (via HashService)
- Returns ResponseUserDto (password excluded)
- Default role: USER

---

### findOne(id: string)

**Input**:
```typescript
id: string  // User UUID
```

**Output (Success - 200)**:
```typescript
ResponseUserDto {
  id: string;
  fullName: string;
  email: string;
  role: Role;
}
```

**Output (Error - 404)**:
```typescript
throw new NotFoundException('User not found')
```

**Business Rules**:
- Returns only public fields (no password)
- Used for API responses
- Throws if user not found

---

### findByEmail(email: string)

**Input**:
```typescript
email: string  // e.g., "user@example.com"
```

**Output (Success)**:
```typescript
User | undefined
{
  id: string;
  fullName: string;
  email: string;
  password?: undefined;  // Not included
  role: Role;
  ...
}
```

**Business Rules**:
- Email normalized (lowercase, trimmed) for lookup
- Returns undefined if not found (no exception)
- Password excluded from response
- Used internally for email availability checks

---

### findByEmailWithPassword(email: string)

**Input**:
```typescript
email: string  // e.g., "user@example.com"
```

**Output (Success)**:
```typescript
User | null
{
  id: string;
  fullName: string;
  email: string;
  password: string;      // ONLY method that includes hashed password
  role: Role;
  ...
}
```

**Business Rules**:
- Email normalized (lowercase, trimmed) for lookup
- ONLY method that includes password in response
- Returns null if not found (no exception)
- Used by AuthService for credential validation
- Password is hashed value, not plaintext

---

### update(id: string, updateUserDto: UpdateUserDto)

**Input**:
```typescript
{
  fullName?: string;
  email?: string;
  password?: string;  // Not supported in current implementation
}
```

**Output (Success - 200)**:
```typescript
ResponseUserDto {
  id: string;
  fullName: string;
  email: string;
  role: Role;
}
```

**Output (Error - 404)**:
```typescript
throw new NotFoundException('User not found')
```

**Output (Error - 409)**:
```typescript
throw new ConflictException('Email already registered.')
// Only if updating email to duplicate (case-insensitive)
```

**Business Rules**:
- Email normalized (lowercase, trimmed) when updated
- Email uniqueness checked (case-insensitive) if changed
- Other fields updated without uniqueness constraints
- Returns ResponseUserDto (password excluded)
