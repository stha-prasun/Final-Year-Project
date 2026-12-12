# Navbar — Implementation Plan

## Goal

Store the navbar builder configuration in the database and expose it through the NestJS API, following the structure and conventions of `src/module/auth`.

- One **single global navbar** (not per-user, not multi-slug).
- **Normalized relational storage** (`Navbar` + `NavbarItem` + `NavbarItemChild`), not a JSON blob.
- Public `GET /api/v1/navbar`; admin-only `PUT /api/v1/navbar` guarded by the existing `access_token` JWT cookie.
- The builder saves the whole configuration at once; the update endpoint is a **full replace**.
- Logo is persisted as an opaque string. No image upload, storage, or serving work in this scope.

## Decisions

- **Storage:** normalized tables with explicit `sortOrder`, so items and dropdown children stay ordered.
- **Identity:** each item keeps the numeric `id` used by the builder as `clientId`. It is required for selection and drag identity across reloads.
- **Types:** stored as an enum (`LINK`, `DROPDOWN`, `BUTTON`); mapped to the API values `link`, `drop`, `btn`.
- **Write strategy:** inside one transaction, upsert the singleton `Navbar` row, delete its items (children cascade), then recreate items and children from the payload. Simple, atomic, and order-safe.
- **Read:** items ordered by `sortOrder`, children ordered by `sortOrder`.
- **Auth:** new `JwtAuthGuard` in the auth module; only the `PUT` route uses it.
- **Validation:** `class-validator` DTOs (same style as `LoginDto`) with nested validation and a reusable safe-URL decorator.
- **Default:** if no navbar row exists, `GET` returns a built-in default and does not write. The first `PUT` creates the row.

## Data Model

Add to `prisma/schema.prisma`:

```prisma
enum NavbarItemType {
  LINK
  DROPDOWN
  BUTTON
}

model Navbar {
  id        String   @id @default("main")
  brand     String   @default("Tvashta")
  logo      String   @default("")
  align     String   @default("flex-end")
  bg        String   @default("#ffffff")
  fg        String   @default("#1f2b26")
  accent    String   @default("#fac461")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  items     NavbarItem[]

  @@map("navbars")
}

model NavbarItem {
  id        String         @id @default(uuid())
  navbarId  String
  clientId  Int
  type      NavbarItemType
  label     String
  url       String?
  sortOrder Int
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt
  navbar    Navbar         @relation(fields: [navbarId], references: [id], onDelete: Cascade)
  children  NavbarItemChild[]

  @@unique([navbarId, clientId])
  @@index([navbarId, sortOrder])
  @@map("navbar_items")
}

model NavbarItemChild {
  id        String     @id @default(uuid())
  itemId    String
  label     String
  url       String
  sortOrder Int
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  item      NavbarItem @relation(fields: [itemId], references: [id], onDelete: Cascade)

  @@index([itemId, sortOrder])
  @@map("navbar_item_children")
}
```

Notes:

- `id` defaults to the constant `"main"` to enforce a single global navbar. The service always upserts `where: { id: NAVBAR_SINGLETON_ID }`.
- `clientId` is unique per navbar (`@@unique([navbarId, clientId])`). Duplicate ids in one payload are rejected by DTO validation before the database is touched.
- `onDelete: Cascade` on both relations means deleting items automatically removes their children during a full replace.
- Migrations are run in `Backend`: `npm run prisma:format`, then `npx prisma migrate dev --name add_navbar`, then `npm run prisma:generate`.

## Folder Structure

Mirrors `src/module/auth`:

```
Backend/src/module/navbar/
├── api/
│   ├── navbar.controller.ts
│   ├── navbar.module.ts
│   ├── navbar.service.ts
│   ├── navbar.swagger.ts
│   ├── constants/
│   │   └── navbar.constants.ts
│   ├── dto/
│   │   ├── update-navbar.dto.ts
│   │   ├── navbar-item.dto.ts
│   │   └── navbar-item-child.dto.ts
│   ├── entities/
│   │   └── navbar.entity.ts
│   ├── factory/
│   │   └── navbar.factory.ts
│   ├── interface/
│   │   └── navbar.interface.ts
│   └── repository/
│       └── navbar.repository.ts
└── docs/
    ├── NAVBAR_IMPLEMENTATION_PLAN.md
    └── NAVBAR_MODULE.md
```

## Files

### 1. `src/common/validators/url.validator.ts`

Pure helper plus decorator, following `string.validator.ts`:

- `isSafeNavUrl(value: unknown): boolean`
  - `false` for non-strings or blank strings.
  - `false` when the trimmed value starts with `javascript:`, `data:`, or `vbscript:` (case-insensitive).
  - `true` for relative paths (`/`, `#`, `?`), `http(s)://`, `mailto:`, and `tel:`.
- `IsSafeNavUrl(options?: ValidationOptions): PropertyDecorator`
  - `registerDecorator` with a clear default message, e.g. `url contains an unsupported scheme`.

This enforces URL safety on the server; the frontend guard is not sufficient on its own.

### 2. `src/module/auth/api/guards/jwt-auth.guard.ts`

```ts
@Injectable()
export class JwtAuthGuard implements CanActivate { ... }
```

- Read the token from `request.cookies?.[ACCESS_TOKEN_COOKIE]`.
- No token → `UnauthorizedException(AUTH_MESSAGES.UNAUTHORIZED)`.
- `await jwtService.verifyAsync(token)`; any failure → `UnauthorizedException(AUTH_MESSAGES.UNAUTHORIZED)`.
- Return `true` on success.
- `ACCESS_TOKEN_COOKIE` already exists in `constants/auth.constants.ts`; add `UNAUTHORIZED` (and optionally `INVALID_TOKEN`) to `AUTH_MESSAGES`.

### 3. Auth wiring changes

- `src/main.ts`: `import cookieParser from 'cookie-parser';` and `app.use(cookieParser());` right after `NestFactory.create`.
  - The login flow only *sets* the cookie; reading it in the guard requires cookie parsing.
- `src/module/auth/api/auth.module.ts`:
  - `providers`: add `JwtAuthGuard`.
  - `exports`: `[JwtModule, JwtAuthGuard]`.
- No change to `CORS` is required; `main.ts` already enables credentials and lists the frontend origins.
- Frontend requests must use `withCredentials: true` (follow-up work).

### 4. `constants/navbar.constants.ts`

- `NAVBAR_SINGLETON_ID = 'main'`
- `NAVBAR_REPOSITORY = Symbol('NAVBAR_REPOSITORY')`
- `NAVBAR_ITEM_TYPES = ['link', 'drop', 'btn'] as const`
- `NAVBAR_ALIGNS = ['flex-start', 'center', 'flex-end'] as const`
- `NAVBAR_MAX_ITEMS = 30`
- `NAVBAR_MAX_ITEM_CHILDREN = 20`
- `NAVBAR_MAX_LABEL_LENGTH = 60`
- `NAVBAR_MAX_BRAND_LENGTH = 80`
- `NAVBAR_MAX_URL_LENGTH = 2048`
- `NAVBAR_MAX_LOGO_LENGTH = 2_000_000`
- `HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/`
- `NAVBAR_MESSAGES = { UPDATED: 'Navbar updated', ... }`
- `DEFAULT_NAVBAR`: brand `Tvashta`, `logo` empty, `align` `flex-end`, `bg` `#ffffff`, `fg` `#1f2b26`, `accent` `#fac461`, and the current builder starter items (Home, Menu dropdown with two kids, About, Gallery, Contact button).

### 5. `interface/navbar.interface.ts`

- `NavbarItemType = 'link' | 'drop' | 'btn'`
- `NavbarChildEntity { label; url }`
- `NavbarItemEntity { id: number; type; label; url?; kids? }`
- `NavbarEntity { brand; logo; align; bg; fg; accent; items: NavbarItemEntity[] }`
- `NavbarWriteItem` / `NavbarWriteModel` used by the repository (mapped types, sort orders resolved).
- `NavbarRecord` = Prisma `Navbar` including ordered `items` and `children`.
- `NavbarRepositoryContract`:
  - `find(): Promise<NavbarRecord | null>`
  - `save(input: NavbarWriteModel): Promise<NavbarRecord>`

### 6. `entities/navbar.entity.ts`

`NavbarEntity` class (public response shape). Reuse the item/child shapes from the interface, or declare mirrored classes.

### 7. `factory/navbar.factory.ts`

- `toEntity(record: NavbarRecord): NavbarEntity`
  - Map enum to API type, `clientId → id`, order-preserving.
  - Omit `url` for dropdowns and omit `kids` for non-dropdowns.
- `toWriteModel(dto: UpdateNavbarDto): NavbarWriteModel`
  - Trim `brand` and every label using `common/normalizers/string.normalizer.ts`.
  - Apply `sortOrder` from array index for items and children.
  - Map API type to `NavbarItemType`.
- `toDefault(): NavbarEntity` from `DEFAULT_NAVBAR`.

### 8. DTOs

`dto/navbar-item-child.dto.ts`

- `label`: `@IsNonEmptyString`, `@MaxLength(NAVBAR_MAX_LABEL_LENGTH)`
- `url`: `@IsSafeNavUrl`, `@MaxLength(NAVBAR_MAX_URL_LENGTH)`

`dto/navbar-item.dto.ts`

- `id`: `@IsInt`, `@Min(1)`
- `type`: `@IsIn(NAVBAR_ITEM_TYPES)`
- `label`: `@IsNonEmptyString`, `@MaxLength(NAVBAR_MAX_LABEL_LENGTH)`
- `url`: `@ValidateIf((item) => item.type !== 'drop')`, `@IsSafeNavUrl`, `@MaxLength(NAVBAR_MAX_URL_LENGTH)`
- `kids`: `@ValidateIf((item) => item.type === 'drop')`, `@IsArray`, `@ArrayMinSize(1)`, `@ArrayMaxSize(NAVBAR_MAX_ITEM_CHILDREN)`, `@ValidateNested({ each: true })`, `@Type(() => NavbarItemChildDto)`

`dto/update-navbar.dto.ts`

- `brand`: `@IsNonEmptyString`, `@MaxLength(NAVBAR_MAX_BRAND_LENGTH)`
- `logo`: `@IsOptional`, `@IsString`, `@MaxLength(NAVBAR_MAX_LOGO_LENGTH)`
- `align`: `@IsIn(NAVBAR_ALIGNS)`
- `bg`, `fg`, `accent`: `@Matches(HEX_COLOR_PATTERN)`
- `items`: `@IsArray`, `@ArrayMaxSize(NAVBAR_MAX_ITEMS)`, `@ArrayUnique((item) => item.id)`, `@ValidateNested({ each: true })`, `@Type(() => NavbarItemDto)`

The global `ValidationPipe({ transform: true, whitelist: true })` in `main.ts` already covers transformation and stripping of unknown fields. `@Type` is required for nested payloads.

### 9. `repository/navbar.repository.ts`

`@Injectable() class NavbarRepository implements NavbarRepositoryContract`, injecting the global `PrismaService`.

`find()`:

```ts
prisma.navbar.findUnique({
  where: { id: NAVBAR_SINGLETON_ID },
  include: {
    items: {
      orderBy: { sortOrder: 'asc' },
      include: { children: { orderBy: { sortOrder: 'asc' } } },
    },
  },
});
```

`save(input)`:

- `prisma.$transaction(async (tx) => { ... })`.
- Upsert the navbar header at `NAVBAR_SINGLETON_ID` (`update` all style fields, `create` with the singleton id).
- `tx.navbarItem.deleteMany({ where: { navbarId } })` — children cascade.
- Recreate with nested creates: `items: { create: input.items.map(...) }` including `children: { create: ... }`.
- Return the fresh record using the same `include` as `find()`.

Full replace keeps the code small and guarantees the persisted order matches the builder exactly.

### 10. `navbar.service.ts`

- `get(): Promise<NavbarEntity>` — `find()`; return `NavbarFactory.toEntity(record)` or `NavbarFactory.toDefault()` when null.
- `update(dto: UpdateNavbarDto): Promise<NavbarEntity>` — `NavbarFactory.toWriteModel(dto)` → `save()` → `toEntity()`.

### 11. `navbar.controller.ts`

```ts
@Controller('navbar')
export class NavbarController {
  // GET /navbar — public
  @Get()
  @ApiGetNavbar()
  async get() { ... }

  // PUT /navbar — admin only
  @Put()
  @UseGuards(JwtAuthGuard)
  @ApiUpdateNavbar()
  async update(@Body() dto: UpdateNavbarDto) { ... }
}
```

Response envelopes (consistent with the login response style):

- `GET` → `{ success: true, navbar }`
- `PUT` → `{ success: true, message: NAVBAR_MESSAGES.UPDATED, navbar }`

### 12. `navbar.swagger.ts`

- `ApiGetNavbar()` — operation summary, `200` response with the navbar schema and an example matching the builder payload, `500` documented if desired.
- `ApiUpdateNavbar()` — operation summary, request body example (the exact shape from the builder), `200`, `400` (invalid payload), `401` (missing/invalid cookie). Use `ApiCookieAuth('access_token')`.

### 13. `navbar.module.ts`

```ts
@Module({
  imports: [AuthModule],
  controllers: [NavbarController],
  providers: [
    NavbarService,
    { provide: NAVBAR_REPOSITORY, useClass: NavbarRepository },
  ],
})
export class NavbarModule {}
```

Importing `AuthModule` makes the exported `JwtModule` and `JwtAuthGuard` available to the navbar controller. `PrismaModule` is global, so no extra import is needed.

### 14. `app.module.ts`

Add `NavbarModule` to `imports` after `AuthModule`.

### 15. `docs/NAVBAR_MODULE.md`

Short module doc in the style of `AUTH_MODULE.md`:

- What it does (public read, guarded full replace).
- Endpoints and response envelopes.
- File list.
- Storage notes (`clientId`, `sortOrder`, cascade).
- Mention the auth guard and `cookie-parser` dependency.
- Out of scope: logo uploads, multiple navbars, per-user configs.

## API Contract

### `GET /api/v1/navbar` (public)

```json
{
  "success": true,
  "navbar": {
    "brand": "Tvashta",
    "logo": "",
    "align": "flex-end",
    "bg": "#ffffff",
    "fg": "#1f2b26",
    "accent": "#fac461",
    "items": [
      { "id": 1, "type": "link", "label": "Home", "url": "/" },
      {
        "id": 2,
        "type": "drop",
        "label": "Menu",
        "kids": [
          { "label": "Coffee", "url": "/menu/coffee" },
          { "label": "Pastries", "url": "/menu/pastries" }
        ]
      },
      { "id": 3, "type": "btn", "label": "Contact", "url": "/contact" }
    ]
  }
}
```

### `PUT /api/v1/navbar` (requires `access_token` cookie)

Request body:

```json
{
  "brand": "Himal Studio",
  "logo": "",
  "align": "flex-end",
  "bg": "#ffffff",
  "fg": "#1f2340",
  "accent": "#4338ca",
  "items": [
    { "id": 1, "type": "link", "label": "Home", "url": "/" },
    {
      "id": 2,
      "type": "drop",
      "label": "Services",
      "kids": [
        { "label": "Web design", "url": "/design" },
        { "label": "Hosting", "url": "/hosting" }
      ]
    },
    { "id": 3, "type": "link", "label": "About", "url": "/about" },
    { "id": 4, "type": "btn", "label": "Contact us", "url": "/contact" }
  ]
}
```

Response:

```json
{ "success": true, "message": "Navbar updated", "navbar": { "...": "same shape as GET" } }
```

## Security and Edge Cases

- Unauthenticated or invalid token on `PUT` → `401`. Missing token and failed verification return the same generic message.
- Unsafe URL schemes (`javascript:`, `data:`, `vbscript:`) are rejected with `400`; relative paths, `http(s)`, `mailto`, and `tel` are allowed.
- Duplicate item ids → `400` via `@ArrayUnique` (before the DB unique constraint).
- `drop` without children → `400`; non-`drop` `url` is required.
- Labels and brand are trimmed before persistence.
- Empty `items` is allowed (the builder permits deleting everything).
- `logo` is capped by length only. Data URLs from the current frontend will still round-trip; a proper upload pipeline is future work.
- `GET` never writes; it returns the built-in default when no row exists.
- `PUT` is atomic: the header upsert and the item/child replacement happen in one transaction.

## Environment and Dependencies

- Runtime: `cookie-parser`.
- Dev: `@types/cookie-parser`.
- No new environment variables (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URLS` already exist).

## Implementation Order

1. Add the Prisma enum and models; run `prisma format`, migrate (`add_navbar`), and generate.
2. Add `common/validators/url.validator.ts`.
3. Add `JwtAuthGuard`; wire `cookie-parser` in `main.ts`; export the guard and `JwtModule` from `AuthModule`; add auth messages.
4. Create navbar `constants`, `interface`, `entities`, and `factory`.
5. Create the three DTOs.
6. Create `repository`, `service`, `controller`, and `swagger`.
7. Create `navbar.module.ts` and register it in `app.module.ts`.
8. Add `docs/NAVBAR_MODULE.md`.
9. Build, lint, and verify.

## Verification

1. `npm run build` and `npm run lint` in `Backend`.
2. Confirm the migration SQL creates `navbars`, `navbar_items`, `navbar_item_children`, the `NavbarItemType` enum, and cascade foreign keys.
3. Manual checks (Swagger or curl):
   - `GET /api/v1/navbar` → `200` with the default config.
   - `PUT /api/v1/navbar` without a cookie → `401`.
   - `POST /api/v1/auth/login` storing the cookie jar, then `PUT` with the cookie → `200`; `GET` returns the saved, ordered configuration (items and dropdown children).
   - `PUT` with `javascript:alert(1)` as a URL → `400`.
4. Optional: `npm run prisma:studio` to inspect rows and ordering.

## Out of Scope

- Frontend integration (fetch on mount, `PUT` on save, computing `nextId` as `max(id) + 1`).
- Logo/image upload, storage, optimization, or static serving.
- Multiple navbars (header/footer) or per-user configurations.
- Versioning/history of navbar changes.
- Automated tests (consistent with the auth module for now).
