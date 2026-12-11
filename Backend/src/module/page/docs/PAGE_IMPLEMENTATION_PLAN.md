# Page Builder — Backend Implementation Plan

## Goal

Implement the backend for the page builder: create, read, update, and delete pages and their absolutely positioned elements.

- Follow the existing `auth` / `navbar` folder structure and conventions.
- Public read access for published pages.
- Protected mutations and protected admin reads for the dashboard.
- No page versions.
- No `sortOrder` / `zIndex`.
- No seed changes. The pages table starts empty.
- This document is a plan only. No module code is implemented yet.

## Current State

The Prisma schema and migration already exist:

- Enums: `PageStatus`, `PageElementType`
- Models: `Page`, `PageElement`
- Migration: `20261211152921_add_pages`
- Relations: `PageElement.page` cascades when a page is deleted.

No `page` NestJS module exists yet. `prisma/seed.ts` remains unchanged.

## Decisions

- **Public reads:** `GET /api/v1/pages` and `GET /api/v1/pages/:id` return **published pages only**.
- **Dashboard reads:** `GET /api/v1/pages/admin` and `GET /api/v1/pages/admin/:id` are protected and return all pages, including drafts.
- **Mutations:** `POST`, `PATCH`, and `DELETE` are protected by `JwtAuthGuard`.
- **Write strategy:** `PATCH /pages/:id` optionally replaces all elements. If `elements` is omitted, elements are untouched. If `elements: []`, all elements are removed.
- **Element identity:** element IDs are database UUIDs. Replacing elements generates new IDs; the API response is the source of truth.
- **Ordering:** no `sortOrder`. Elements are returned by `createdAt asc`. Overlapping elements may not preserve their visual stacking order after reload. Add `zIndex` later only if needed.
- **Published timestamp:** `publishedAt` is set when a page is created or updated with `status: "published"`, and cleared when set to `draft`. If `status` is omitted, `publishedAt` is left unchanged.
- **Layering:** repository + interface + factory + entity + constants + Swagger, matching `navbar`.
- **Auth:** method-level `@UseGuards(JwtAuthGuard)`, because some `GET` routes are public and others are protected.
- **Seed:** do not modify `prisma/seed.ts`. Home is not seeded. The pages table starts empty.

## Data Model

Already applied in `Backend/prisma/schema.prisma`:

```prisma
enum PageStatus {
  draft
  published
}

enum PageElementType {
  heading
  text
  button
  box
  image
}

model Page {
  id               String        @id @default(uuid())
  title            String
  slug             String        @unique
  description      String        @default("")
  metaTitle        String        @default("")
  metaDescription  String        @default("")
  status           PageStatus    @default(draft)
  noindex          Boolean       @default(false)
  canvasWidth      Int           @default(1280)
  canvasHeight     Int           @default(1100)
  canvasBackground String        @default("#FFFFFF")
  publishedAt      DateTime?
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
  elements         PageElement[]

  @@index([status])
  @@index([updatedAt])
  @@map("pages")
}

model PageElement {
  id              String          @id @default(uuid())
  pageId          String
  type            PageElementType
  text            String          @default("")
  x               Int             @default(0)
  y               Int             @default(0)
  width           Int
  height          Int
  backgroundColor String?
  textColor       String?
  borderColor     String?
  borderWidth     Int?
  cornerRadius    Int?
  src             String?
  alt             String?
  href            String?
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
  page            Page            @relation(fields: [pageId], references: [id], onDelete: Cascade)

  @@index([pageId])
  @@map("page_elements")
}
```

## Folder Structure

Mirror `src/module/navbar/api`:

```text
Backend/src/module/page/
├── api/
│   ├── page.controller.ts
│   ├── page.module.ts
│   ├── page.service.ts
│   ├── page.swagger.ts
│   ├── constants/
│   │   └── page.constants.ts
│   ├── dto/
│   │   ├── create-page.dto.ts
│   │   ├── update-page.dto.ts
│   │   └── page-element.dto.ts
│   ├── entities/
│   │   └── page.entity.ts
│   ├── factory/
│   │   └── page.factory.ts
│   ├── interface/
│   │   └── page.interface.ts
│   └── repository/
│       └── page.repository.ts
└── docs/
    └── PAGE_IMPLEMENTATION_PLAN.md
```

## API Contract

### Public

| Method | Route | Returns |
|---|---|---|
| `GET` | `/api/v1/pages` | Published pages, metadata only |
| `GET` | `/api/v1/pages/:id` | One published page with elements |

`GET /pages` orders by `updatedAt desc`. It does not include elements.

`GET /pages/:id` includes elements ordered by `createdAt asc`. A draft or missing page returns `404`.

### Protected

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/pages/admin` | All pages, metadata only |
| `GET` | `/api/v1/pages/admin/:id` | Any page with elements |
| `POST` | `/api/v1/pages` | Create page |
| `PATCH` | `/api/v1/pages/:id` | Update page and optionally replace elements |
| `DELETE` | `/api/v1/pages/:id` | Delete page |

Route ordering matters: declare the `admin` GET routes before `GET :id`, or Express will match `admin` as an ID.

### Response Envelopes

```json
{ "success": true, "pages": [] }
{ "success": true, "page": {} }
{ "success": true, "message": "Page created", "page": {} }
{ "success": true, "message": "Page updated", "page": {} }
{ "success": true, "message": "Page deleted" }
```

### Create Page Body

```json
{
  "title": "About",
  "slug": "/about",
  "description": "A short page description.",
  "metaTitle": "About",
  "metaDescription": "A short meta description.",
  "status": "draft",
  "noindex": false,
  "canvasWidth": 1280,
  "canvasHeight": 1100,
  "canvasBackground": "#FFFFFF"
}
```

### Update Page Body

Every field is optional:

```json
{
  "title": "About us",
  "canvasHeight": 1400,
  "canvasBackground": "#FAFAFA",
  "elements": [
    {
      "type": "heading",
      "text": "About us",
      "x": 120,
      "y": 100,
      "width": 540,
      "height": 120,
      "backgroundColor": null,
      "textColor": null,
      "borderColor": null,
      "borderWidth": null,
      "cornerRadius": null,
      "src": null,
      "alt": null,
      "href": null
    }
  ]
}
```

Element behavior:

- `elements` omitted → retain existing elements
- `elements: [...]` → delete all existing elements and create the supplied array
- `elements: []` → delete all elements

## Files and Responsibilities

### 1. `constants/page.constants.ts`

- `PAGE_REPOSITORY = Symbol('PAGE_REPOSITORY')`
- `PAGE_MESSAGES`:
  - `CREATED`
  - `UPDATED`
  - `DELETED`
  - `NOT_FOUND`
  - `SLUG_TAKEN`
- Validation limits:
  - `PAGE_MAX_TITLE_LENGTH = 80`
  - `PAGE_MAX_SLUG_LENGTH = 200`
  - `PAGE_MAX_DESCRIPTION_LENGTH = 160`
  - `PAGE_MAX_META_TITLE_LENGTH = 60`
  - `PAGE_MAX_META_DESCRIPTION_LENGTH = 160`
  - `PAGE_MAX_ELEMENTS = 200`
  - `PAGE_MAX_ELEMENT_TEXT_LENGTH = 5000`
  - `PAGE_MAX_URL_LENGTH = 2048`
  - `PAGE_MAX_ALT_LENGTH = 200`
- Canvas limits:
  - width `320–3840`
  - height `600–10000`
- Patterns:
  - `PAGE_HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/`
  - `PAGE_ELEMENT_COLOR_PATTERN = /^(#[0-9a-fA-F]{6}|transparent)$/`
  - `PAGE_SLUG_PATTERN = /^\/[a-z0-9-]*$/`
- Defaults:
  - `PAGE_DEFAULT_CANVAS_WIDTH = 1280`
  - `PAGE_DEFAULT_CANVAS_HEIGHT = 1100`
  - `PAGE_DEFAULT_CANVAS_BACKGROUND = '#FFFFFF'`

### 2. `interface/page.interface.ts`

Prisma record types:

- `PageSummaryRecord` = `Page`
- `PageRecord` = `Page & { elements: PageElement[] }`

Write models:

- `PageElementWriteModel`
- `PageCreateModel`
- `PageUpdateModel`

Repository contract:

- `findPublishedAll(): Promise<PageSummaryRecord[]>`
- `findPublishedById(id: string): Promise<PageRecord | null>`
- `findAll(): Promise<PageSummaryRecord[]>`
- `findById(id: string): Promise<PageRecord | null>`
- `create(input: PageCreateModel): Promise<PageRecord>`
- `update(id: string, input: PageUpdateModel): Promise<PageRecord>`
- `remove(id: string): Promise<void>`

### 3. `entities/page.entity.ts`

- `PageElementEntity`
- `PageEntity` (includes `elements`)
- `PageListItemEntity` (does not include `elements`)

### 4. `factory/page.factory.ts`

- `toListItemEntity(record: PageSummaryRecord): PageListItemEntity`
- `toEntity(record: PageRecord): PageEntity`
- `toCreateModel(dto: CreatePageDto): PageCreateModel`
- `toUpdateModel(dto: UpdatePageDto): PageUpdateModel`
- `toElementWriteModel(dto: PageElementDto): PageElementWriteModel`

Mapping rules:

- Trim `title`, `slug`, and text fields.
- Preserve `elements: []` so the update can clear elements.
- Set `publishedAt` when `status` is provided:
  - `published` → `new Date()`
  - `draft` → `null`
- Keep undefined optional fields undefined so Prisma leaves them unchanged on update.

### 5. DTOs

`dto/page-element.dto.ts`

- `type`: `@IsEnum(PageElementType)`
- `text`: optional, `@IsString`, `@MaxLength(PAGE_MAX_ELEMENT_TEXT_LENGTH)`
- `x`, `y`: `@IsInt`, `@Min(0)`
- `width`, `height`: `@IsInt`, `@Min(1)`
- `backgroundColor`, `textColor`, `borderColor`: optional, `@Matches(PAGE_ELEMENT_COLOR_PATTERN)`
- `borderWidth`: optional, `@IsInt`, `@Min(0)`, `@Max(24)`
- `cornerRadius`: optional, `@IsInt`, `@Min(0)`, `@Max(200)`
- `src`, `alt`: optional, `@IsString`, length limits
- `href`: optional, `@IsSafeNavUrl` from `common/validators/url.validator.ts`, `@MaxLength(PAGE_MAX_URL_LENGTH)`

`dto/create-page.dto.ts`

- `title`: `@IsNonEmptyString`, `@MaxLength(PAGE_MAX_TITLE_LENGTH)`
- `slug`: `@Matches(PAGE_SLUG_PATTERN)`, `@MaxLength(PAGE_MAX_SLUG_LENGTH)`
- `description`: optional, `@IsString`, `@MaxLength`
- `metaTitle`: optional, `@IsString`, `@MaxLength`
- `metaDescription`: optional, `@IsString`, `@MaxLength`
- `status`: optional, `@IsEnum(PageStatus)`
- `noindex`: optional, `@IsBoolean`
- `canvasWidth`: optional, `@IsInt`, min/max
- `canvasHeight`: optional, `@IsInt`, min/max
- `canvasBackground`: optional, `@Matches(PAGE_HEX_COLOR_PATTERN)`

`dto/update-page.dto.ts`

- Extends `PartialType(CreatePageDto)` from `@nestjs/mapped-types`
- Adds `elements?: PageElementDto[]` with `@IsOptional`, `@IsArray`, `@ArrayMaxSize(PAGE_MAX_ELEMENTS)`, `@ValidateNested({ each: true })`, `@Type(() => PageElementDto)`

### 6. `repository/page.repository.ts`

`@Injectable() class PageRepository implements PageRepositoryContract`

Injects the global `PrismaService`.

- `findPublishedAll()`:
  ```ts
  prisma.page.findMany({
    where: { status: PageStatus.published },
    orderBy: { updatedAt: 'desc' },
  })
  ```
- `findPublishedById(id)`:
  ```ts
  prisma.page.findFirst({
    where: { id, status: PageStatus.published },
    include: { elements: { orderBy: { createdAt: 'asc' } } },
  })
  ```
- `findAll()`: same as published list without the status filter.
- `findById(id)`: same as published detail without the status filter.
- `create(input)`:
  - `prisma.page.create({ data: input, include: { elements: ... } })`
  - catch Prisma `P2002` on `slug` → `ConflictException(PAGE_MESSAGES.SLUG_TAKEN)`
- `update(id, input)`:
  - nested replace:
    ```ts
    data: {
      ...pageFields,
      ...(input.elements !== undefined
        ? { elements: { deleteMany: {}, create: input.elements } }
        : {}),
    }
    ```
  - catch Prisma `P2002` on `slug` → `ConflictException(PAGE_MESSAGES.SLUG_TAKEN)`
  - return with elements ordered by `createdAt asc`
- `remove(id)`:
  - `prisma.page.delete({ where: { id } })`
  - elements cascade

### 7. `page.service.ts`

Injects `@Inject(PAGE_REPOSITORY) private readonly pageRepository: PageRepositoryContract`.

Methods:

- `listPublished(): Promise<PageListItemEntity[]>`
- `getPublished(id: string): Promise<PageEntity>`
  - throw `NotFoundException(PAGE_MESSAGES.NOT_FOUND)` when missing or draft
- `listAll(): Promise<PageListItemEntity[]>`
- `getAny(id: string): Promise<PageEntity>`
  - throw `NotFoundException(PAGE_MESSAGES.NOT_FOUND)` when missing
- `create(dto: CreatePageDto): Promise<PageEntity>`
- `update(id: string, dto: UpdatePageDto): Promise<PageEntity>`
  - verify the page exists first
- `remove(id: string): Promise<void>`
  - verify the page exists first

### 8. `page.controller.ts`

`@Controller('pages')`

Public:

- `@Get()` → `listPublished()`
- `@Get(':id')` → `getPublished(id)`

Protected:

- `@Get('admin')` with `@UseGuards(JwtAuthGuard)` → `listAll()`
- `@Get('admin/:id')` with `@UseGuards(JwtAuthGuard)` → `getAny(id)`
- `@Post()` with `@UseGuards(JwtAuthGuard)` → `create(dto)`
- `@Patch(':id')` with `@UseGuards(JwtAuthGuard)` → `update(id, dto)`
- `@Delete(':id')` with `@UseGuards(JwtAuthGuard)` → `remove(id)`

Declare `admin` routes before `:id`.

Response envelopes are built in the controller.

### 9. `page.swagger.ts`

Compact decorators matching `navbar.swagger.ts`:

- `ApiListPages()` — public
- `ApiGetPage()` — public
- `ApiListAdminPages()` — cookie auth
- `ApiGetAdminPage()` — cookie auth
- `ApiCreatePage()` — cookie auth
- `ApiUpdatePage()` — cookie auth
- `ApiDeletePage()` — cookie auth

Document `200`, `201`, `400`, `401`, `404`, and `409` where relevant.

### 10. `page.module.ts`

```ts
@Module({
  imports: [AuthModule],
  controllers: [PageController],
  providers: [
    PageService,
    {
      provide: PAGE_REPOSITORY,
      useClass: PageRepository,
    },
  ],
})
export class PageModule {}
```

`AuthModule` provides `JwtAuthGuard`. `PrismaModule` is global, so it does not need to be imported.

### 11. `app.module.ts`

Add `PageModule` to `imports` after `NavbarModule`.

## Security and Edge Cases

- Public reads never expose drafts.
- Public read of a draft or missing page → `404`.
- Missing/invalid cookie on protected routes → `401`.
- Duplicate slug → `409` (`P2002`).
- Missing page on update/delete → `404`.
- Invalid payload → `400` via the global `ValidationPipe`.
- The global validation pipe already uses `transform: true` and `whitelist: true`.
- Slug is lowercase and starts with `/`; the current frontend generates slugs this way.
- `elements` are replaced atomically by the nested Prisma write.
- Element order is `createdAt asc`; there is no persisted stacking order.
- Element IDs change after a full replace; the frontend should use the returned page.
- Deleting a page removes its elements through the cascade FK.

## Implementation Order

1. Create `constants/page.constants.ts`.
2. Create `interface/page.interface.ts`, `entities/page.entity.ts`, and `factory/page.factory.ts`.
3. Create `dto/page-element.dto.ts`, `dto/create-page.dto.ts`, and `dto/update-page.dto.ts`.
4. Create `repository/page.repository.ts`.
5. Create `page.service.ts`.
6. Create `page.swagger.ts` and `page.controller.ts`.
7. Create `page.module.ts` and register `PageModule` in `app.module.ts`.
8. Run `npm run build` and `npm run lint` in `Backend`.
9. Manually verify the endpoints through Swagger or curl.

## Verification

1. `npm run build` in `Backend`.
2. `npm run lint` in `Backend`.
3. Start the backend and log in to obtain the `access_token` cookie.
4. Check:
   - `GET /api/v1/pages` → `200`, empty list initially.
   - `POST /api/v1/pages` → `201`.
   - `GET /api/v1/pages` → published pages only.
   - `GET /api/v1/pages/:id` → published page with elements.
   - `GET /api/v1/pages/admin` without a cookie → `401`.
   - `GET /api/v1/pages/admin` with a cookie → all pages.
   - `PATCH /api/v1/pages/:id` with elements → elements replaced.
   - `PATCH` with `elements: []` → elements cleared.
   - Duplicate slug → `409`.
   - `DELETE /api/v1/pages/:id` → `200`; subsequent read → `404`.
5. Confirm `prisma/seed.ts` was not changed.

## Out of Scope

- Frontend integration and Save button wiring.
- Public site page rendering.
- Lookup by slug (`GET /pages/slug/:slug`).
- Page versions/history.
- Duplicate page endpoint.
- Media library and image upload integration beyond storing `src`.
- Element z-order / overlap ordering.
- Seed data for pages.
- Automated tests.
