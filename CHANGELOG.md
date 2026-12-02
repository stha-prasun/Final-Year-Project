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

### Changed

- Prisma Client is generated to `Backend/generated` and provided through a global `PrismaModule`.

### Removed

- Sample root controller and service; the backend exposes no HTTP endpoints for now.

## [0.1.0] - 2026-11-29

### Added

- NestJS backend scaffold with a sample root endpoint.
- React 19 + TypeScript + Vite frontend scaffold.
- Dashboard app scaffold (React 19 + TypeScript + Vite).
- Dashboard wired into root scripts, formatting and type checks.
- Root tooling: Biome formatter, Lefthook git hooks and convenience scripts.
- Project documentation: README, contributing guide, contributors and MIT license.
