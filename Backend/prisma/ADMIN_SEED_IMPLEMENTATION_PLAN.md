# Admin Seed — Implementation Plan

## Goal

Provide a configurable, idempotent admin seed for the NestJS + Prisma 7 backend.

- Seed credentials come from environment variables.
- Running the seed twice updates the existing admin instead of creating a duplicate.
- The application must refuse to start when required environment variables are missing.

This document is a plan only. No implementation has been applied yet.

## Decisions

- **Roles:** Add a `Role` enum containing **only `ADMIN`** for now. The `User.role`
  column defaults to `ADMIN`.
- **Seed location:** `Backend/prisma/seed.ts`, wired through Prisma's native seed
  command (`prisma db seed`).
- **Hashing:** `bcryptjs` (pure JS, no native build) with cost factor `12`.
- **Idempotency key:** `User.email` (already `@unique`). Use `prisma.user.upsert`.
- **Re-run behavior:** Update `name`, `password`, and `role` on every run.
- **Missing env:** Fail fast. The seed exits non-zero, and the NestJS app does not
  boot if required env vars are absent.

## Environment Variables

| Variable         | Required | Used by     | Notes                           |
| ---------------- | -------- | ----------- | ------------------------------- |
| `DATABASE_URL`   | Yes      | App + seed  | Existing requirement.           |
| `ADMIN_EMAIL`    | Yes      | Seed + boot | Unique key for the upsert.      |
| `ADMIN_PASSWORD` | Yes      | Seed + boot | Hashed with bcrypt before save. |
| `ADMIN_NAME`     | No       | Seed        | Defaults to `Admin`.            |
| `PORT`           | No       | App         | Defaults to `8000`.             |

> Note: Because the app must not start when these are missing, every runtime
> environment (dev, docker, prod) must define `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
> If that becomes undesirable later, move the `ADMIN_*` checks into the seed only
> and keep `DATABASE_URL` as the sole boot-time requirement.

## Files To Change

### 1. `Backend/prisma/schema.prisma`

Add an enum and a role column:

```prisma
enum Role {
  ADMIN
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  password  String
  role      Role     @default(ADMIN)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}
```

### 2. Migration

Run:

```bash
npx prisma migrate dev --name add_user_role
npx prisma generate
```

Expected migration SQL:

```sql
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "role" "Role" NOT NULL DEFAULT 'ADMIN';
```

Existing rows become `ADMIN` because of the default.

### 3. `Backend/prisma/seed.ts`

Behavior:

1. `import 'dotenv/config'` so the script works standalone.
2. Read `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optional `ADMIN_NAME`.
3. Validate: throw a clear error if `ADMIN_EMAIL` or `ADMIN_PASSWORD` is missing.
4. Create the Prisma client with the PostgreSQL driver adapter, matching
   `PrismaService`:

   ```ts
   const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
   const prisma = new PrismaClient({ adapter });
   ```

5. Hash the password: `await bcrypt.hash(password, 12)`.
6. Upsert by email:

   ```ts
   const admin = await prisma.user.upsert({
     where: { email },
     update: { name, password: hash, role: Role.ADMIN },
     create: { email, name, password: hash, role: Role.ADMIN },
   });
   ```

7. Log whether the admin was created or updated.
8. Disconnect in `finally`; set a non-zero exit code on failure.

Import the generated client and enum from `../generated/prisma/client.js`.

### 4. `Backend/prisma.config.ts`

Register the seed command:

```ts
migrations: {
  path: 'prisma/migrations',
  seed: 'tsx prisma/seed.ts',
}
```

`tsx` is used instead of `ts-node` because the generated Prisma client is
TypeScript that imports its own files with `.js` specifiers; `tsx` resolves
those correctly at runtime.

### 5. `Backend/package.json`

- Add `bcryptjs` to `dependencies` (latest v3 ships its own types).
- Add `tsx` to `devDependencies` (seed runner).
- Add script: `"db:seed": "prisma db seed"`.

### 6. `Backend/.env.example`

Document the new variables:

```dotenv
ADMIN_EMAIL="admin@example.com"
ADMIN_NAME="Admin"
ADMIN_PASSWORD="change-me"
```

The real `.env` stays gitignored.

### 7. App boot-time env validation

Add `Backend/src/config/env.validation.ts`:

- Export a `validate(config: Record<string, unknown>)` function.
- Check required keys: `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- Throw a descriptive error listing every missing key.
- Return the config unchanged when valid.

Wire it in `Backend/src/app.module.ts`:

```ts
ConfigModule.forRoot({
  isGlobal: true,
  validate,
}),
```

`ConfigModule` invokes `validate` during bootstrap. A thrown error aborts
startup, satisfying "the app should not start if env is missing".

## Edge Cases

- **Seed run twice:** `upsert` on `email` updates the same row. No duplicate.
- **Email changed between runs:** A new admin row is created because the old
  email is no longer matched. This is expected; keep the email stable.
- **Missing seed env:** Seed exits non-zero with a message naming the missing
  variable(s).
- **Missing boot env:** NestJS fails to bootstrap and the process exits.
- **Empty-string env values:** Treat whitespace-only values as missing.
- **Password rotation:** Re-running the seed resets the admin password to the
  current `ADMIN_PASSWORD`. This is intentional.
- **Single-value enum:** `Role` contains only `ADMIN`. Any future `User` created
  without an explicit role also defaults to `ADMIN`; revisit this when real
  non-admin users are introduced.
- **Bcrypt output:** Stored password is a `$2...` hash, never plaintext.

## Verification Steps

1. Run migrations and generate the client.
2. `npm run db:seed` → expect a "created" log.
3. `npm run db:seed` again → expect an "updated" log and still exactly one row
   for `ADMIN_EMAIL`.
4. Inspect the row: `role = ADMIN`, `password` starts with `$2`.
5. Temporarily remove `ADMIN_EMAIL` or `ADMIN_PASSWORD`:
   - `npm run db:seed` fails with a clear message.
   - `npm run start` fails to boot.
6. `npm run lint` and `npx tsc --noEmit` pass.

## Out of Scope

- Authentication/login endpoints.
- Password reset or admin management APIs.
- Additional roles (`USER`, etc.).
