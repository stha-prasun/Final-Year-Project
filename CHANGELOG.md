# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Tailwind CSS v4 in the dashboard, wired through the Vite plugin.
- Prisma ORM 7.10.1 integration in the backend using the `pg` driver adapter.
- PostgreSQL 16 service via Docker Compose with a persisted volume and healthcheck.
- Initial `User` model and Prisma migration.
- Login endpoint `POST /api/v1/auth/login` that validates email/password, checks the bcrypt hash, and returns the user while setting a 7-day `httpOnly` `access_token` JWT cookie.
- Global `CommonModule` with plain string normalizers (`trim`, `normalizeEmail`) and validators plus custom `@IsEmail()` / `@IsNonEmptyString()` decorators.
- Auth repository, factory, entity and interface layers, including the `AUTH_REPOSITORY` injection token.
- Swagger documentation at `/api-docs`, with login metadata kept in `auth.swagger.ts`.
- `JWT_SECRET` / `JWT_EXPIRES_IN` environment configuration and startup logs for the backend, API base and Swagger URLs.
- Login implementation plan under `Backend/src/module/auth/docs`.
- `class-validator`, `class-transformer` and `@nestjs/swagger` dependencies.

### Changed

- Auth routes are served under the `/api/v1` global prefix.
- A global `ValidationPipe` now validates and transforms request payloads.
- The auth module is login-only; scaffolded CRUD endpoints were replaced.
- Biome parser enables `unsafeParameterDecoratorsEnabled` for Nest parameter decorators.

### Removed

- Sample root controller and service.
- Scaffolded auth CRUD DTOs and their placeholder specs.

## [0.1.0] - 2026-11-29

### Added

- NestJS backend scaffold with a sample root endpoint.
- React 19 + TypeScript + Vite frontend scaffold.
- Dashboard app scaffold (React 19 + TypeScript + Vite).
- Dashboard wired into root scripts, formatting and type checks.
- Root tooling: Biome formatter, Lefthook git hooks and convenience scripts.
- Project documentation: README, contributing guide, contributors and MIT license.
