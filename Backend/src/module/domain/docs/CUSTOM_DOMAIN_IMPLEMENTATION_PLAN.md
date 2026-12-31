# Custom Domain Module - Implementation Plan

Custom domain for a user's published site, simulated locally with names like `examplesite.local` or `examplesite.localhost`.

This document is split into two phases:

- **Phase 1 (this implementation):** Prisma model and the backend `domain` module (`GET` / `PUT` / `DELETE`).
- **Phase 2 (documented, not implemented yet):** Caddy wildcard routing for local user domains, run through Docker Compose. The public hostname resolver, renderer-side API calls, and the renderer itself are skipped for now.

The Dashboard UI is intentionally not covered here. It will be planned and implemented separately once the backend API exists.

Phase 1 is self-contained on the backend: the authenticated API can read, connect, change, and disconnect a domain. Adding the Dashboard page and opening the saved domain in a browser come later.

---

## 1. Confirmed Decisions

| Decision | Choice |
|---|---|
| Storage | Dedicated `Domain` table, one domain per user (`ownerId` unique), `hostname` unique. Not a column on `User`. |
| Local naming | Accept `.localhost`, `.local`, and `.test` suffixes. `.localhost` is the suggested default because browsers resolve `*.localhost` to loopback with no hosts-file edit. `.local` is accepted for the exact flow in the research (`examplesite.local`) and needs a hosts-file entry. |
| Ownership | Domain endpoints always use the authenticated user (`JwtAuthGuard` / `request.user.sub`). A body `hostname` can never select another owner. |
| Connect and change | A single `PUT /api/v1/domain` upserts the user's domain. |
| Normalization and validation | Server-side in a pure factory helper so connect and any later hostname lookup use the same rules. |
| Conflict | `409` when the hostname already belongs to another user. |
| Dependencies | None. No new backend packages. |
| Phase 1 scope | Backend only: Prisma model and `domain` module. No Dashboard, no `Frontend/`, no Caddy, no public resolver. The Dashboard is handled separately later. |
| Caddy scope | One job only: take requests for simulated user domains (e.g. `examplesite.local`) and send them to the published-site renderer. Caddy is not used for the Dashboard, `/api/*`, `/uploads/*`, or anything else. |
| Caddy runtime | Runs as a service in `docker/docker-compose.yml` using `docker/Caddyfile`. No local Caddy install. |

The Phase 1 work mirrors the existing `Backup` module: NestJS feature module with `api/` + `docs/` and a Prisma migration. The Dashboard page and hook will be added later.

---

## 2. Target Flow (Full Picture)

```text
Visitor
  |
  |  http://examplesite.local
  v
Caddy (only *.localhost / *.local -> published-site renderer)
  |
  v
Published-site renderer (Frontend)
  |
  |  reads window.location.hostname, then calls the backend directly
  |  GET http://localhost:8000/api/v1/domain/resolve?host=examplesite.local
  v
NestJS: Domain lookup by hostname
  |
  v
Postgres
  |
  v
{ ownerId } -> existing public endpoints called directly by the renderer
(/pages/public, /navbar/public, /content/public/*)
```

Caddy's only role is getting `http://examplesite.local` to the renderer. The Dashboard, backend API, and uploads stay on their normal origins.

Later, once the Dashboard page exists and the published-site frontend is built, the flow will be:

1. Caddy receives `http://examplesite.local` and forwards to the published-site frontend, keeping the hostname.
2. The frontend reads the hostname (`window.location.hostname`) and asks the backend "which site is this?" (through a public lookup endpoint defined when this phase starts).
3. The backend looks up `domains.hostname` in Postgres and returns the site data (pages, navbar, content).
4. The frontend renders it.

That frontend flow is not part of the current work.

In Phase 1 only this part is real:

```text
API client (cookie-authenticated; Dashboard comes later)
  |
  |  GET / PUT / DELETE /api/v1/domain
  v
NestJS domain module
  |
  v
Postgres: domains table
```

No public route is exposed in Phase 1, and no Dashboard UI is built in Phase 1. The public hostname lookup and renderer shown in the diagram are future work and are not part of this plan.

---

## 3. Data Model

Add to `Backend/prisma/schema.prisma`:

```prisma
model Domain {
  id        String   @id @default(uuid())
  ownerId   String   @unique
  hostname  String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  owner     User     @relation(fields: [ownerId], references: [id], onDelete: Cascade)

  @@map("domains")
}
```

Add the back-relation on `User`:

```prisma
model User {
  // ...existing fields...
  domain Domain?
}
```

Why a separate table instead of `User.customDomain`:

- The domain feature owns its model, like `Navbar` and `ContentType` already do.
- The migration touches only a new table, not the `users` table used by auth.
- Later phases can add columns (`status`, `verifiedAt`, `lastCheckedAt`) without bloating auth queries.
- Deleting a user removes the domain through the existing cascade style.

Constraints and behavior:

- `ownerId @unique` = one domain per user for now. Changing the domain replaces the row's `hostname`.
- `hostname @unique` = a hostname can belong to only one user. Postgres enforces it, so concurrent claims cannot both win.
- Hostnames are stored normalized (lowercase, no scheme, no port, no path).
- Migration: `prisma migrate dev --name add_domain`. It only creates `domains`, its two unique indexes, and the foreign key. No data backfill.

---

## 4. API

All routes live under `/api/v1/domain` (global prefix from `main.ts`) and require the `access_token` cookie through `JwtAuthGuard`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/domain` | Yes | Read the caller's connected domain |
| `PUT` | `/api/v1/domain` | Yes | Connect or replace the caller's domain |
| `DELETE` | `/api/v1/domain` | Yes | Disconnect the caller's domain |

### 4.1 `GET /api/v1/domain`

Returns the caller's domain or `null`.

```json
{
  "success": true,
  "domain": {
    "hostname": "examplesite.local",
    "url": "http://examplesite.local",
    "createdAt": "2026-12-31T10:00:00.000Z",
    "updatedAt": "2026-12-31T10:00:00.000Z"
  }
}
```

Not connected:

```json
{
  "success": true,
  "domain": null
}
```

`url` is derived (`http://${hostname}`), not stored.

### 4.2 `PUT /api/v1/domain`

Request:

```json
{
  "hostname": "examplesite.local"
}
```

Behavior:

1. `hostname` is required and must be a string with a reasonable max length (253).
2. Normalize and validate (see section 5). Invalid input returns `400`.
3. Look up an existing domain with the same normalized hostname.
   - Owned by the same user: update is idempotent, return `200`.
   - Owned by another user: return `409`.
4. Otherwise upsert the caller's row (`where: { ownerId }`) with the new hostname.
5. If the unique constraint on `hostname` is hit during the write (race between step 3 and step 4), catch Prisma `P2002` and return the same `409`.

Success:

```json
{
  "success": true,
  "message": "Domain connected successfully",
  "domain": {
    "hostname": "examplesite.local",
    "url": "http://examplesite.local",
    "createdAt": "2026-12-31T10:00:00.000Z",
    "updatedAt": "2026-12-31T10:00:00.000Z"
  }
}
```

Errors use the standard Nest shape:

```json
{
  "statusCode": 409,
  "message": "This domain is already connected to another site",
  "error": "Conflict"
}
```

### 4.3 `DELETE /api/v1/domain`

Deletes the caller's row. Idempotent: if nothing is connected it still returns `200`.

```json
{
  "success": true,
  "message": "Domain disconnected successfully"
}
```

### 4.4 Not in This Plan

No public hostname lookup (such as `GET /api/v1/domain/resolve`) and no renderer-side calls are included. This plan only exposes the authenticated `GET` / `PUT` / `DELETE` routes above.

---

## 5. Hostname Rules

Normalization runs first, then validation. Both live in `DomainFactory` as pure functions.

Normalization steps, in order:

1. Trim surrounding whitespace.
2. Lowercase.
3. Strip a leading `http://` or `https://`.
4. Strip a trailing path, query, or hash (`/anything` after the host).
5. Strip a trailing port (`:80`, `:3000`).
6. Strip a trailing dot (`examplesite.local.`).

Validation rules:

- Total length is 1-253 characters.
- At least two dot-separated labels (`examplesite.local`, not `examplesite`).
- Each label is 1-63 characters, lowercase letters, digits, or hyphen; must not start or end with a hyphen.
- Must end with one of the allowed suffixes: `localhost`, `local`, `test`.
- No wildcard (`*.`), underscore, space, `@`, or embedded protocol/path remnants.

| Input | Result | Reason |
|---|---|---|
| `ExampleSite.Local` | `examplesite.local` | normalized |
| `https://examplesite.local/` | `examplesite.local` | scheme and slash stripped |
| `examplesite.local:3000` | `examplesite.local` | port stripped |
| `portfolio.localhost` | `portfolio.localhost` | valid `.localhost` |
| `my-site.test` | `my-site.test` | valid `.test` |
| `examplesite.com` | `400` | suffix not allowed yet |
| `examplesite` | `400` | needs at least two labels |
| `-shop.local` | `400` | label starts with hyphen |
| `my_shop.local` | `400` | invalid character |
| `*.examplesite.local` | `400` | wildcard not allowed |

Notes:

- The suffix allowlist keeps the feature in its local-simulation scope. Real public domains can be added later by extending the constant (and adding real DNS/TLS verification in Phase 2+).
- Reserved labels (`api`, `www`, `app`, `admin`) are not blocked in Phase 1. Caddy only forwards user domains to the renderer and the backend is reached directly, so a hostname like `api.localhost` does not collide with anything.
- `.localhost` vs `.local`: modern browsers resolve any `*.localhost` name to loopback automatically, so `examplesite.localhost` works immediately. `examplesite.local` needs `127.0.0.1 examplesite.local` in the OS hosts file (or local DNS). Both are accepted; the later Dashboard UI can suggest either.

---

## 6. Backend Module Structure

New folder `Backend/src/module/domain/`, mirroring `module/backup`:

```text
Backend/src/module/domain/
|-- api/
|   |-- constants/domain.constants.ts
|   |-- dto/set-domain.dto.ts
|   |-- entities/domain.entity.ts
|   |-- factory/domain.factory.ts
|   |-- interface/domain.interface.ts
|   |-- repository/domain.repository.ts
|   |-- domain.controller.ts
|   |-- domain.module.ts
|   |-- domain.service.ts
|   `-- domain.swagger.ts
`-- docs/CUSTOM_DOMAIN_IMPLEMENTATION_PLAN.md
```

| File | Responsibility |
|---|---|
| `constants/domain.constants.ts` | `DOMAIN_REPOSITORY` injection token, messages, allowed suffixes, length limits. |
| `dto/set-domain.dto.ts` | `SetDomainDto` with `hostname!: string` (`@IsString`, `@IsNotEmpty`, `@MaxLength(253)`). |
| `interface/domain.interface.ts` | `DomainRecord` (Prisma row shape), `DomainEntity` (row + derived `url`), `DomainRepositoryContract`. |
| `entities/domain.entity.ts` | `DomainEntity`, `DomainStatusEntity` types used by the service and Swagger. |
| `factory/domain.factory.ts` | `normalizeHostname(input)`, `assertValidHostname(hostname)`, `toEntity(record)`. Pure, no Nest dependencies beyond `BadRequestException`, easy to unit test. |
| `repository/domain.repository.ts` | `findByOwnerId`, `findByHostname`, `upsertForOwner`, `deleteByOwnerId`. Only this file touches `PrismaService`. |
| `domain.service.ts` | `get(ownerId)`, `connect(ownerId, dto)`, `disconnect(ownerId)`. Calls the factory, enforces the conflict rules, converts Prisma `P2002` to `ConflictException`. |
| `domain.controller.ts` | `@Controller('domain')`. `GET` and `PUT` guarded with `JwtAuthGuard`; `DELETE` guarded too. Uses `AuthenticatedRequest` and `request.user.sub`. Returns `{ success, domain }` / `{ success, message }`. |
| `domain.swagger.ts` | `ApiGetDomain`, `ApiConnectDomain`, `ApiDisconnectDomain` with `ApiCookieAuth('access_token')` and `400`/`401`/`409` responses. |
| `domain.module.ts` | Imports `AuthModule`, registers controller, service, and repository via the token provider (same pattern as `BackupModule`). |

Other backend changes:

- `Backend/src/app.module.ts`: import and register `DomainModule`.
- `Backend/src/module/auth/api/...`: no changes. `JwtAuthGuard` already provides `request.user.sub`.
- `Backend/src/main.ts`: no CORS change needed for Phase 1. The Dashboard will call the API from its already-allowed origin when its UI is added later.
- No new packages.

---

## 7. Phase 2 - Local Caddy Simulation (Not Implemented Here)

Documented so the data model and rules do not need to change later. Caddy is the only Phase 2 item covered here. The public hostname resolver, the renderer-side API calls, and the renderer itself are skipped for now. Illustrative only; final ports are decided when Phase 2 starts.

### 7.1 Caddy (Docker Compose service)

Caddy does exactly one thing: route simulated user domains to the published-site renderer. No dashboard block, no API routing, no uploads routing. It runs as a service in the existing `docker/docker-compose.yml`; nothing is installed on the host.

New file `docker/Caddyfile` (next to the compose file):

```caddyfile
# Only simulated user domains, e.g. http://examplesite.local
http://*.localhost, http://*.local {
    reverse_proxy host.docker.internal:5173
}
```

Add to `docker/docker-compose.yml` alongside `postgres` and `minio`:

```yaml
services:
  # ...existing postgres and minio services...

  caddy:
    image: caddy:2-alpine
    container_name: fyp-caddy
    restart: unless-stopped
    ports:
      - "80:80"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

- `localhost:5173` is the Frontend dev server / published-site renderer running on the host. The final port is decided when Phase 2 starts.
- Because Caddy is inside a container, `localhost` inside that container is Caddy itself. `host.docker.internal` points back to the host machine, and the `extra_hosts` entry makes that name work on Linux as well as Docker Desktop (Windows/macOS).
- Only port `80` is published. If HTTPS with `tls internal` is added later, also publish `443:443` and persist `/data` and `/config` in named volumes so Caddy keeps its local CA.
- Start/stop: `docker compose -f docker/docker-compose.yml up -d caddy` and `docker compose -f docker/docker-compose.yml stop caddy`.
- The Dashboard keeps running on its own origin (e.g. `http://localhost:3000`) and talks to the backend directly, exactly as it does today. Caddy is not involved.
- The backend API (`localhost:8000`) and `/uploads` are not behind Caddy, and this plan does not cover how the renderer fetches site data (no resolver endpoint, no CORS changes).
- Plain HTTP is recommended for the local simulation: no certificate trust steps and no browser warnings.
- For `.local` names, add `127.0.0.1 examplesite.local` to the OS hosts file. For `.localhost` names, nothing is needed.

Phase 2 files are limited to `docker/Caddyfile` (new) and the caddy service in `docker/docker-compose.yml`.

---

## 8. Phase 1 Files Summary

Create:

- `Backend/prisma/migrations/<timestamp>_add_domain/migration.sql` (generated)
- `Backend/src/module/domain/api/constants/domain.constants.ts`
- `Backend/src/module/domain/api/dto/set-domain.dto.ts`
- `Backend/src/module/domain/api/entities/domain.entity.ts`
- `Backend/src/module/domain/api/factory/domain.factory.ts`
- `Backend/src/module/domain/api/interface/domain.interface.ts`
- `Backend/src/module/domain/api/repository/domain.repository.ts`
- `Backend/src/module/domain/api/domain.controller.ts`
- `Backend/src/module/domain/api/domain.module.ts`
- `Backend/src/module/domain/api/domain.service.ts`
- `Backend/src/module/domain/api/domain.swagger.ts`
- Unit tests: `Backend/src/module/domain/api/factory/domain.factory.spec.ts`, `Backend/src/module/domain/api/domain.service.spec.ts`

Edit:

- `Backend/prisma/schema.prisma` (`Domain` model, `User.domain` relation)
- `Backend/src/app.module.ts` (register `DomainModule`)

No Dashboard or `Frontend/` files are touched in Phase 1.

Regenerate the Prisma client after migrating (`Backend/generated/prisma` is the configured output).

---

## 9. Tests and Verification

Backend unit tests (Jest is already configured; currently there are no `*.spec.ts` files, so these are the first for this module):

- Factory normalization: case, scheme, port, trailing slash, trailing dot, surrounding whitespace.
- Factory validation accepts `.local`, `.localhost`, `.test`; rejects other suffixes, single labels, empty labels, bad characters, leading/trailing hyphens, wildcards, and overlong input.
- Service `get` returns `null` when nothing is connected and a `url`-bearing entity when connected.
- Service `connect` creates, idempotently re-saves the same hostname, replaces the user's previous hostname, and rejects a hostname owned by another user with `409`.
- Service maps Prisma `P2002` on insert/update to `409`.
- Service `disconnect` deletes by `ownerId` and is idempotent.
- Repository methods use `ownerId` and `hostname` filters as expected (mocked Prisma).

Manual API checks (there is no Dashboard UI in Phase 1, so obtain the `access_token` cookie directly from the login endpoint using the seeded admin credentials from `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then reuse it with `curl -b`):

```bash
# Log in and store the access_token cookie
curl -c cookies.txt -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ADMIN_EMAIL","password":"ADMIN_PASSWORD"}'

# Not connected yet
curl -b cookies.txt http://localhost:8000/api/v1/domain

# Connect
curl -b cookies.txt -X PUT http://localhost:8000/api/v1/domain \
  -H "Content-Type: application/json" \
  -d '{"hostname":"https://ExampleSite.Local:3000/"}'
# -> 200, hostname "examplesite.local"

# Invalid suffix
curl -b cookies.txt -X PUT http://localhost:8000/api/v1/domain \
  -H "Content-Type: application/json" \
  -d '{"hostname":"examplesite.com"}'
# -> 400

# Same hostname from a second user's cookie (log in again with -c cookies2.txt) -> 409

# Disconnect
curl -b cookies.txt -X DELETE http://localhost:8000/api/v1/domain
# -> 200, then GET returns domain: null

# No cookie -> 401
curl -X GET http://localhost:8000/api/v1/domain
```

Commands to run after implementation:

```bash
npm --prefix Backend run build
npm --prefix Backend run lint
npm --prefix Backend run test
```

---

## 10. Out of Scope (Phase 1)

- Dashboard page, hook, route, sidebar entry, Redux state, or any change in `Dashboard/` (planned separately later)
- Caddy configuration, container, or startup wiring
- Public hostname lookup (`GET /api/v1/domain/resolve` or equivalent) and all renderer-side API calls
- Published-site renderer, hostname-based rendering, or any change in `Frontend/`
- Real domain verification, DNS record instructions, ACME/TLS, or production certificates
- Public suffixes other than `localhost`, `local`, `test`
- Multiple domains per user, subdomain management, or domain redirects
- Reserved-label blocking (`api`, `www`, etc.)
- Changes to authentication, CORS, or existing public endpoints
