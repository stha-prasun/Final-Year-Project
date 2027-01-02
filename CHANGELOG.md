# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- NestJS backend scaffold with a sample root endpoint.
- React 19 + TypeScript + Vite frontend scaffold.
- Dashboard app scaffold (React 19 + TypeScript + Vite), wired into root scripts, formatting and type checks.
- Root tooling: Biome formatter, Lefthook git hooks and convenience scripts.
- Project documentation: README, contributing guide, contributors and MIT license.
- Tailwind CSS v4 in the dashboard, wired through the Vite plugin.
- Prisma ORM 7.10.1 integration in the backend using the `pg` driver adapter.
- PostgreSQL 16 service via Docker Compose with a persisted volume and healthcheck.
- Initial `User` model, admin seed and Prisma migrations.
- Login endpoint `POST /api/v1/auth/login` that validates email/password, checks the bcrypt hash, and returns the user while setting a 7-day `httpOnly` `access_token` JWT cookie.
- Public registration endpoint and dashboard signup page.
- Forgot password and reset password endpoints and dashboard flows.
- Global `CommonModule` with plain string normalizers (`trim`, `normalizeEmail`) and validators plus custom `@IsEmail()` / `@IsNonEmptyString()` decorators.
- Auth repository, factory, entity and interface layers, including the `AUTH_REPOSITORY` injection token.
- Swagger documentation at `/api-docs`, with API docs kept alongside each module.
- `JWT_SECRET` / `JWT_EXPIRES_IN` environment configuration and startup logs for the backend, API base and Swagger URLs.
- Navbar module with per-user navbar settings, items, child links, manual ordering, image upload and a public endpoint.
- Dashboard navbar builder with live preview, item editor, brand/colour controls and navbar state in Redux.
- Page module with pages and page elements API, per-user ownership, draft/published status and public page delivery.
- Dashboard pages library and page builder editor with draggable elements, mobile layout support, colour controls and collection blocks.
- Headless CMS content module with content types, custom fields, entries, taxonomy support and public content endpoints.
- Dashboard content manager for creating content types, editing fields and managing entries.
- Image upload module with compression and storage support.
- Dashboard backup and restore page connected to the backend, with live page/content/navbar counts, backup download, restore upload and a custom confirmation modal.
- Backend backup and restore module with authenticated download, status and restore endpoints, `lastBackupAt` tracking, 10 MB file upload limit and full owner-data replacement on restore.
- Backup and restore guide in `Backend/src/module/backup/docs/BACKUP.md`.
- Shared dashboard footer across admin pages.
- Dashboard custom domain page for connecting, changing and disconnecting a site domain.
- Backend custom domain module with authenticated `GET`, `PUT` and `DELETE` endpoints under `/api/v1/domain`, hostname normalization and a `Domain` Prisma model with migration.
- Caddy service in Docker Compose with a wildcard `Caddyfile` that routes `*.localhost` and `*.local` hosts to the published-site renderer.
- `class-validator`, `class-transformer` and `@nestjs/swagger` dependencies.

### Changed

- Auth routes are served under the `/api/v1` global prefix.
- A global `ValidationPipe` now validates and transforms request payloads.
- The auth module is login-only; scaffolded CRUD endpoints were replaced.
- Biome parser enables `unsafeParameterDecoratorsEnabled` for Nest parameter decorators.
- Pages, navbar and uploads are scoped to the signed-in user.
- Navbar items use a unified `link` / `drop` / `btn` type and are ordered by `sortOrder`.
- Dashboard components and pages converted to TypeScript (`.tsx`).
- Page builder element handling simplified and connected to the pages API.
- Dashboard sidebar cleaned up by removing Components and Media links.
- Active sidebar item no longer shows a diamond indicator.
- Dashboard document title set to Tvashta.
- Login endpoint sends its response manually with an explicit `200` status.

### Removed

- Sample root controller and service.
- Scaffolded auth CRUD DTOs and their placeholder specs.
