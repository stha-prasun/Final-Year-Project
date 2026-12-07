# Auth Module

The auth module handles admin login.

## What it does

1. Receives `POST /api/v1/auth/login` with `{ email, password }`.
2. Validates the input and normalizes the email (trim + lowercase).
3. Looks up the user by email in the database.
4. Compares the password with the stored bcrypt hash.
5. Signs a JWT and sets it in an `httpOnly` `access_token` cookie (7 days).
6. Returns the user in the response body.

Invalid input returns `400`. Unknown email or wrong password returns `401`.

## Files

- `auth.controller.ts` — the login route.
- `auth.swagger.ts` — Swagger docs for the route.
- `auth.service.ts` — lookup, password check, token signing.
- `repository/auth.repository.ts` — database queries.
- `factory/auth.factory.ts` — builds the response user and JWT payload.
- `dto/login.dto.ts` — login payload with validation decorators.
- `constants/auth.constants.ts` — cookie name, token TTL, messages, repository token.
- `interface/auth.interface.ts` — types and repository contract.
- `entities/auth.entity.ts` — public user shape.

## Configuration

- `JWT_SECRET` (required) — signs the token.
- `JWT_EXPIRES_IN` (optional, default `7d`).

## Not included

- Refresh tokens, logout, protected routes, registration, password reset.
