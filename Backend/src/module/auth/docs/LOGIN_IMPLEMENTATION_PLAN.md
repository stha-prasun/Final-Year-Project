# Login — Implementation Plan

## Goal

Implement a simple `POST /auth/login` for the NestJS + Prisma backend.

- Email and password are **validated and normalized** using custom validators/normalizers from `src/common` before reaching the service.
- The service checks the database, then verifies the password hash with `bcryptjs`.
- On success, issue a **JWT** (not a session) and deliver it as an **httpOnly cookie**.
- Single access token, **7-day** expiry. No refresh flow.

This document is a plan only. No implementation is applied yet.

## Decisions

- **Token:** JWT via `@nestjs/jwt`, signed with `JWT_SECRET`, expiry `7d`.
- **Delivery:** `httpOnly` cookie named `access_token` (`secure` in production, `sameSite=lax`, `path=/`, `maxAge` 7 days). Response body returns the user only; the token never appears in JSON.
- **Password hashing:** `bcryptjs` (already installed). `bcrypt.compare` for login.
- **Validation:** Custom functions, no `class-validator`. The controller normalizes and validates using the common helpers; the DTO is a plain data class.
- **Normalization:** email = trim + lowercase. **Password is not trimmed** (whitespace can be significant); it is only validated as required/non-empty.
- **Errors:** Always return a generic `401 Unauthorized` ("Invalid email or password") for unknown email or wrong password to prevent user enumeration. Invalid payload → `400 Bad Request`.
- **Scaffold:** Replace the generated CRUD methods/DTOs with login only.

## Request Flow

1. `POST /auth/login` receives `{ email, password }`.
2. Controller normalizes the fields with the common normalizers (`trim` / `normalizeEmail`).
3. Controller validates with the common validators and throws `BadRequestException` with field errors if invalid, then builds a plain `LoginDto`.
4. `AuthService.login(dto)`:
   - `AuthRepository.findByEmail(email)` (case-insensitive).
   - No user → generic `UnauthorizedException`.
   - `bcrypt.compare(password, user.password)` fails → generic `UnauthorizedException`.
   - Build JWT payload and `jwtService.signAsync(payload)`.
5. Controller sets the `access_token` httpOnly cookie and returns `{ user }`.

## Folder Structure (required)

```
Backend/src/
├── common/
│   ├── normalizers/
│   │   ├── string.normalizer.ts      # trim, normalizeEmail
│   │   └── index.ts
│   └── validators/
│       ├── string.validator.ts       # isNonEmptyString, isEmail, hasMinLength
│       └── index.ts
└── module/auth/api/
    ├── auth.controller.ts            # modify: POST /auth/login
    ├── auth.service.ts               # modify: login()
    ├── auth.module.ts                # modify: JwtModule wiring
    ├── constants/
    │   └── auth.constants.ts
    ├── dto/
    │   └── login.dto.ts              # plain { email, password } data class
    ├── entities/
    │   └── auth.entity.ts            # modify: user response entity
    ├── factory/
    │   └── auth.factory.ts
    ├── interface/
    │   └── auth.interface.ts
    └── repository/
        └── auth.repository.ts
```

## Files

### 1. `src/common/normalizers/string.normalizer.ts`
Pure, framework-free:
- `trim(value: string): string`
- `normalizeEmail(value: string): string` → `trim(value).toLowerCase()`

### 2. `src/common/validators/string.validator.ts`
Pure, framework-free:
- `isNonEmptyString(value: unknown): boolean`
- `isEmail(value: string): boolean` (pragmatic RFC-ish regex, no external lib)
- `hasMinLength(value: string, min: number): boolean`

Two `index.ts` barrels re-export the helpers.

### 3. `dto/login.dto.ts`

Plain data class only — no methods:

```ts
class LoginDto {
  email: string;
  password: string;
}
```

Rules (enforced by the controller using the common helpers):
- `email`: required string, `isEmail` after `normalizeEmail`.
- `password`: required string, `isNonEmptyString`. No complexity/min-length rule on login (avoids locking out existing passwords).
- Reject non-string values safely.

### 4. `interface/auth.interface.ts`
- `JwtPayload { sub: string; email: string; role: Role }`
- `AuthUser { id: string; email: string; name: string; role: Role }`
- `AuthRepositoryContract { findByEmail(email: string): Promise<User | null> }`

### 5. `repository/auth.repository.ts`
- `@Injectable() class AuthRepository implements AuthRepositoryContract`
- Injects the global `PrismaService`.
- `findByEmail(email)` uses `prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } })` so mixed-case seed emails still match the lowercased input.

### 6. `entities/auth.entity.ts`
- `AuthUserEntity` (id, email, name, role) — the public response shape.

### 7. `factory/auth.factory.ts`
- `AuthFactory.toAuthUser(user): AuthUserEntity`
- `AuthFactory.toJwtPayload(user): JwtPayload` (`sub`, `email`, `role`)

### 8. `constants/auth.constants.ts`
- `ACCESS_TOKEN_COOKIE = 'access_token'`
- `ACCESS_TOKEN_TTL = '7d'` and `ACCESS_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000`
- `AUTH_MESSAGES = { INVALID_CREDENTIALS: 'Invalid email or password' }`

### 9. `auth.service.ts`
- Injects `AuthRepository`, `JwtService`.
- `login(dto): Promise<{ accessToken: string; user: AuthUserEntity }>`
- Lookup → compare → sign → map. Never log the password or token.

### 10. `auth.controller.ts`
- `POST /auth/login`, `@Res() res` with a manual `res.status(HttpStatus.OK).json(...)` response.
- Normalize: `email = normalizeEmail(body.email)`, `password = body.password`.
- Validate with `isNonEmptyString` / `isEmail`; on failure throw `BadRequestException` with field errors.
- Build the plain `const dto: LoginDto = { email, password };`.
- `const { accessToken, user } = await service.login(dto);`
- `res.cookie(ACCESS_TOKEN_COOKIE, accessToken, { httpOnly: true, secure: NODE_ENV === 'production', sameSite: 'lax', maxAge: ACCESS_TOKEN_TTL_MS, path: '/' })`
- Return `{ user }`.
- Remove `create/findAll/findOne/update/remove`.

### 11. `auth.module.ts`
- `JwtModule.registerAsync({ inject: [ConfigService], useFactory: (c) => ({ secret: c.getOrThrow('JWT_SECRET'), signOptions: { expiresIn: c.get('JWT_EXPIRES_IN') ?? ACCESS_TOKEN_TTL } }) })`
- Providers: `AuthService`, `AuthRepository` (Prisma is global).

## Environment

Add to `src/config/env.validation.ts` required vars: `JWT_SECRET`.

`.env.example`:
```dotenv
JWT_SECRET="change-me"
JWT_EXPIRES_IN="7d"   # optional, defaults to 7d
```

**Cross-origin note:** if the frontend runs on a different origin, cookie auth requires CORS with credentials. Add in `main.ts` only if needed:
`app.enableCors({ origin: process.env.FRONTEND_URL, credentials: true })` and the client must send `withCredentials: true`. `cookie-parser` is not needed to *set* the login cookie; it is only needed later for a guard that *reads* it.

## Dependencies

- Install `@nestjs/jwt` (runtime). `bcryptjs` already present. No `class-validator`/`class-transformer`.

## Edge Cases & Security

- Generic `401` for both unknown email and bad password.
- Non-string/malformed body → `400` via DTO.
- Email lookup case-insensitive; input lowercased.
- Password never trimmed, never logged, never returned.
- Cookie is `httpOnly`, `secure` in prod, scoped to `/`.
- Over-long inputs are not silently truncated; they simply fail validation.

## Verification

1. `npm install @nestjs/jwt`
2. Manual: seed admin, then `POST /auth/login`:
   - correct → `200`, `Set-Cookie: access_token=...; HttpOnly`
   - wrong password → `401` generic
   - bad payload → `400`
3. `npm run lint` and `npx tsc --noEmit` pass.

> Tests are intentionally skipped for now.

## Out of Scope

- Refresh tokens, logout/revocation, auth guards, protected routes.
- Registration/user management, password reset.
- Additional roles.
