# Signup — Implementation Plan

## Goal

Add a simple account signup flow alongside the existing login flow.

- **Backend:** `POST /api/v1/auth/register` accepts `{ name, email, password }`, validates the input, hashes the password with bcrypt, and stores the user in PostgreSQL via Prisma.
- **Dashboard:** a `/register` page that mirrors the existing login screen, collects the fields, calls the backend, and redirects to login on success.
- **No auto-login.** Registering does not issue a JWT or set the `access_token` cookie. The user must sign in afterwards.
- New accounts use the existing `User` model and its default `ADMIN` role. No Prisma schema change or migration is required.

## Decisions

- **Endpoint:** `POST /api/v1/auth/register`.
- **Payload:** `{ name, email, password }`. `confirmPassword` is frontend-only and is never sent to the backend.
- **Response:** `201 Created` with `{ success: true, message, registeredUser }` where `registeredUser` is the public user shape (`id`, `email`, `name`, `role`). The password hash is never returned.
- **Authentication:** none on this route. It is public, like login. No cookie is set.
- **Password hashing:** `bcryptjs` with cost `12`, matching `prisma/seed.ts`.
- **Duplicate email:** return `409 Conflict` with a generic "email already registered" message.
- **Role:** rely on the schema default (`ADMIN`). Do not accept a role from the client.
- **Validation:** keep using `class-validator` / `class-transformer` as the existing `LoginDto` does, plus the shared normalizers and validators in `src/common`.
- **Name format:** letters, spaces, hyphens, apostrophes, and periods only. **Numbers are rejected** on both the backend and the Dashboard form.
- **UI destination:** after success, show a toast and navigate to `/` (login). No Redux user dispatch.

## Request Flow

1. Dashboard form validates `name`, `email`, `password`, and `confirmPassword` client-side.
2. `POST /api/v1/auth/register` receives `{ name, email, password }`.
3. `ValidationPipe` (already configured globally with `transform` and `whitelist`) runs the DTO:
   - `name` is trimmed, must be non-empty (max 100), and must contain only letters, spaces, hyphens, apostrophes, and periods — **no digits**.
   - `email` is trimmed, lowercased, and must be a valid email.
   - `password` must be non-empty, 8–72 characters.
4. `AuthService.register()`:
   - `AuthRepository.findByEmail(email)` — if a user exists, throw `ConflictException`.
   - `bcrypt.hash(password, 12)`.
   - `AuthRepository.create({ name, email, password: hash })`.
   - Map the result with `AuthFactory.toUser()`.
   - Catch Prisma `P2002` (unique constraint race) and throw the same `ConflictException`.
5. Controller returns the success envelope. **It does not set the `access_token` cookie.**
6. Dashboard shows a success toast and redirects to `/`.

## Folder Structure (required)

```text
Backend/src/
├── common/
│   ├── normalizers/
│   │   └── string.normalizer.ts          # existing: trim, normalizeEmail
│   └── validators/
│       └── string.validator.ts           # existing: IsNonEmptyString
└── module/auth/api/
    ├── auth.controller.ts                # modify: add POST /auth/register
    ├── auth.service.ts                   # modify: add register()
    ├── auth.module.ts                    # unchanged
    ├── auth.swagger.ts                   # modify: add ApiRegister()
    ├── constants/
    │   └── auth.constants.ts             # modify: add signup messages
    ├── dto/
    │   ├── login.dto.ts                  # unchanged
    │   └── register.dto.ts               # new
    ├── entities/
    │   └── auth.entity.ts                # unchanged (reused)
    ├── factory/
    │   └── auth.factory.ts               # unchanged (reused)
    ├── interface/
    │   └── auth.interface.ts             # modify: add create() to repository contract
    └── repository/
        └── auth.repository.ts            # modify: add create()
```

```text
Dashboard/src/
├── App.tsx                               # modify: add /register route
├── components/Login/
│   ├── BrandPanel.jsx                    # unchanged (reused)
│   ├── LoginForm.jsx                     # modify: add "Create account" link
│   └── RegisterForm.jsx                  # new
└── pages/
    ├── Login.jsx                         # unchanged
    └── Register.jsx                      # new
```

## Backend Files

### 1. `dto/register.dto.ts` (new)

```ts
export class RegisterDto {
  name!: string;
  email!: string;
  password!: string;
}
```

Decorators follow the existing `LoginDto` style:

- `name`: `@Transform` trims string values; `@IsNonEmptyString()`; `@MaxLength(100)`; `@Matches(/^[\p{L}\p{M}]+(?:[ '\-.][\p{L}\p{M}]+)*$/u, { message: 'Name must contain only letters, spaces, hyphens, apostrophes, or periods' })` to reject digits.
- `email`: `@Transform` applies `normalizeEmail` for strings, otherwise `''`; `@IsEmail()`.
- `password`: `@IsNonEmptyString()`; `@MinLength(8)`; `@MaxLength(72)`.

Do not define `confirmPassword` here. Unknown fields are removed by the existing `whitelist: true`.

### 2. `interface/auth.interface.ts` (modify)

Add to `AuthRepositoryContract`:

```ts
create(data: { name: string; email: string; password: string }): Promise<User>;
```

Keep `findByEmail` and `JwtPayload` unchanged.

### 3. `repository/auth.repository.ts` (modify)

Add:

```ts
create(data: { name: string; email: string; password: string }): Promise<User> {
  return this.prisma.user.create({ data });
}
```

`data.email` is already normalized by the DTO. Do not change the existing `findByEmail`.

### 4. `auth.service.ts` (modify)

- Import `ConflictException` and `hash` from `bcryptjs`.
- Add `async register(name: string, email: string, password: string)`.
- Existing email check via `findByEmail`.
- Hash with cost `12`.
- Create the user and return `AuthFactory.toUser(user)`.
- Catch `Prisma.PrismaClientKnownRequestError` with code `P2002` and throw `ConflictException`.
- Never log or return the password or hash.
- Leave `login()` untouched.

### 5. `auth.controller.ts` (modify)

Add a new handler:

```ts
@ApiRegister()
@Post('register')
async register(@Body() dto: RegisterDto) {
  const user = await this.authService.register(
    dto.name,
    dto.email,
    dto.password,
  );

  return {
    success: true,
    message: AUTH_MESSAGES.REGISTER_SUCCESS,
    registeredUser: user,
  };
}
```

- No `@Res`, no `res.cookie(...)`.
- Default Nest `POST` status is `201`.
- Leave `login()` untouched.

### 6. `auth.swagger.ts` (modify)

Add `ApiRegister()` using the same `applyDecorators` pattern as `ApiLogin()`:

- `ApiOperation({ summary: 'Create an account with name, email and password' })`.
- `ApiBody` schema for `name`, `email`, `password`.
- `201` success with the `registeredUser` shape.
- `400` invalid payload.
- `409` email already registered.
- No `ApiCookieAuth`, since this route does not set a cookie.

### 7. `constants/auth.constants.ts` (modify)

Add:

```ts
REGISTER_SUCCESS: 'Account created successfully',
EMAIL_TAKEN: 'An account with this email already exists',
```

### 8. `auth.module.ts`

No change. `AuthService`, the repository binding, and `JwtModule` are already registered.

## Dashboard Files

### 1. `pages/Register.jsx` (new)

Mirror the structure of `pages/Login.jsx`:

- Same `BrandPanel` + vertical border + `<main>` layout.
- Render `<RegisterForm />` inside the same `w-full max-w-sm` wrapper.
- Reuse existing Tailwind classes and theme colors. Do not add new dependencies.

### 2. `components/Login/RegisterForm.jsx` (new)

Follow the structure of `LoginForm.jsx`:

- Local state: `name`, `email`, `password`, `confirmPassword`, `showPassword`, `error`.
- Client validation before submitting:
  - Name is non-empty after trim and contains no digits (`/\d/`) and no disallowed characters (allow letters, spaces, hyphens, apostrophes, periods). Show `"Name must not contain numbers."` when a digit is present.
  - Email matches the existing `EMAIL_PATTERN`.
  - Password is at least 8 characters.
  - `password === confirmPassword`.
- Submit with `axios.post`:

```js
axios.post(
  `${API_ENDPOINT}/auth/register`,
  { name: name.trim(), email: email.trim(), password },
  {
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
  },
)
```

- On success: clear the password fields, `toast.success(res.data.message)`, `navigate('/')`. **Do not** dispatch `setLoggedInUser`, and do not navigate to `/dashboard`.
- On error: `toast.error(error.response?.data?.message || 'Signup failed')`.
- Fields: name, email, password (show/hide), confirm password.
- Use `autoComplete="name"`, `"email"`, and `"new-password"` for the password inputs.
- Add a link back to `/` labelled "Already have an account? Sign in".

### 3. `App.tsx` (modify)

Import `Register` from `./pages/Register.jsx` and add:

```jsx
<Route path="/register" element={<Register />} />
```

### 4. `LoginForm.jsx` (modify)

Add a "Create account" link to `/register` (use `Link` from `react-router-dom`). Do not otherwise change the login behaviour.

## Environment

No new environment variables. The Dashboard already reads `VITE_API_ENDPOINT` (see `Dashboard/.env.example`), and the backend already exposes CORS for the Dashboard origin with credentials.

## Error Handling Summary

| Case                                   | Status | Message                                    |
| -------------------------------------- | ------ | ------------------------------------------ |
| Account created                        | `201`  | `Account created successfully`             |
| Missing/invalid field                  | `400`  | DTO validation message                     |
| Name empty or contains digits          | `400`  | `Name must contain only letters, spaces, hyphens, apostrophes, or periods` |
| Email already registered               | `409`  | `An account with this email already exists`|
| Duplicate race (Prisma `P2002`)        | `409`  | Same as above                              |

## Security Notes

- The password is hashed before storage and never returned.
- `role` is not part of the input; the schema default applies.
- Registration does not authenticate the user (no cookie, no token).
- Existing generic login errors are unchanged, so nothing about this feature enables user enumeration beyond the unavoidable duplicate-email check.
- `whitelist: true` strips any extra fields submitted by a client.

## Out of Scope

- Auto-login / issuing a JWT on registration.
- Email verification and resend flows.
- Password reset.
- Captcha / rate limiting.
- Additional roles or role selection.
- Tests (manual verification only, consistent with the login module).

## Verification

1. Backend: `npm --prefix Backend run lint` and the pre-push type check.
2. `POST /api/v1/auth/register` with valid data → `201`, body contains `registeredUser` and no password.
3. Register the same email again → `409`.
4. Submit an invalid email or short password → `400`.
5. Submit `name: "John123"` → `400` with the name-format message. Submit `"John Doe"`, `"Anne-Marie"`, and `"O'Brien"` → accepted.
6. Inspect the `users` row: `password` is a bcrypt hash, not plain text.
7. Confirm the response has **no** `Set-Cookie` header.
8. Dashboard: `/register` blocks names containing digits, renders, client validation works, success redirects to `/` and shows a toast, login still works.
