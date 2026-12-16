# Dynamic Content Module — Implementation Plan

A simple, headless content system for the Tvashta CMS: users define **content types**
with their own fields, add **entries** that follow those fields, and publish them so the
public site can show them.

This document is a plan only. No module code is implemented yet.

---

## 1. Goals

- Users can create **content types** (e.g. "Blog posts", "Menu items").
- For each type, the user defines **fields** (label, type, required, options, order).
- Users add **entries** in a type; each entry has the same fields (required ones must be filled to publish).
- Entries can be **draft** or **published**; only published entries appear publicly.
- Content appears on the public site via a **Collection block** in the Page Builder.
- Public visitors can open an **entry detail page** at a stable URL.

## 2. Current State

- `Backend/` is **NestJS + Prisma (PostgreSQL)**. Modules: `auth`, `navbar`, `page`, `upload`, `prisma`.
- The local Prisma schema has **no content models**. (The `ContentType`/`ContentField`/`ContentEntry`
  tables seen via the `darvi-cms` MCP belong to a *different deployed CMS*, not this repo.)
- Everything is **owner-scoped** (`ownerId` → `User`); public reads use `GET .../public?ownerId=...`;
  mutations use the `access_token` cookie via `JwtAuthGuard`.
- `content.html` is a static mockup of the admin authoring screen.
- `Dashboard/` (Vite + React + Redux) has Pages / Navbar / PageBuilder but **no Content UI**.
- `Frontend/` is a bare **Vite + React SPA** with no router yet.

## 3. Decisions

| Decision | Choice |
|---|---|
| Entry `data` keys | **By field slug** (`data = { "heading": "...", "price": 4.5 }`) |
| Tenancy | **Per user** (`ownerId`), consistent with pages/navbar |
| Field slug stability | Generated from label at creation; **kept stable** on edits |
| Detail URL | **`/c/:typeSlug/:entrySlug`** |
| Public site tech | **SPA + `react-router-dom`**, dynamic `<title>`/meta |
| Public surfacing | **Hybrid**: list via a **Collection block** in the Page Builder; detail via an auto route |

## 4. Phase 1 — Backend Content Module (build first)

### 4.1 Prisma schema additions (`Backend/prisma/schema.prisma`)

```prisma
enum ContentEntryStatus {
  draft
  published
}

enum ContentFieldType {
  text
  textarea
  richtext
  number
  date
  boolean
  select
  email
  url
  image
}

model ContentType {
  id        String         @id @default(uuid())
  ownerId   String
  name      String
  slug      String
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt
  owner     User           @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  fields    ContentField[]
  entries   ContentEntry[]

  @@unique([ownerId, slug])
  @@index([ownerId])
  @@map("content_types")
}

model ContentField {
  id            String           @id @default(uuid())
  contentTypeId String
  label         String
  slug          String           // stable key used in entry.data
  type          ContentFieldType
  required      Boolean          @default(false)
  options       Json?            // string[] for `select`
  sortOrder     Int
  createdAt     DateTime         @default(now())
  updatedAt     DateTime         @updatedAt
  contentType   ContentType      @relation(fields: [contentTypeId], references: [id], onDelete: Cascade)

  @@unique([contentTypeId, slug])
  @@index([contentTypeId, sortOrder])
  @@map("content_fields")
}

model ContentEntry {
  id            String             @id @default(uuid())
  contentTypeId String
  title         String
  slug          String
  status        ContentEntryStatus @default(draft)
  data          Json               // { [field.slug]: value }
  publishedAt   DateTime?
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt
  contentType   ContentType        @relation(fields: [contentTypeId], references: [id], onDelete: Cascade)

  @@unique([contentTypeId, slug])
  @@index([contentTypeId, status])
  @@map("content_entries")
}
```

Also add to `model User`:

```prisma
contentTypes ContentType[]
```

Migration: `npx prisma migrate dev --name add_content_module` (then client regenerates).
`prisma/seed.ts` is left unchanged.

### 4.2 Endpoints (`/api/v1/content`)

**Admin (cookie auth, `JwtAuthGuard`, `request.user.sub` = owner):**

| Method | Route | Purpose |
|---|---|---|
| GET | `/content/types/admin` | List my types (+fields) |
| GET | `/content/types/admin/:id` | One type (+fields) |
| POST | `/content/types/admin` | Create type + nested fields |
| PATCH | `/content/types/admin/:id` | Update type, replace fields |
| DELETE | `/content/types/admin/:id` | Delete type + fields + entries (cascade) |
| GET | `/content/entries/admin?typeId=` | List entries of a type (optional `status`) |
| GET | `/content/entries/admin/:id` | One entry |
| POST | `/content/entries/admin` | Create entry |
| PATCH | `/content/entries/admin/:id` | Update entry |
| DELETE | `/content/entries/admin/:id` | Delete entry |

**Public (no auth):**

| Method | Route | Purpose |
|---|---|---|
| GET | `/content/types/public?ownerId=` | Types + fields for the public site |
| GET | `/content/entries/public?ownerId=&typeSlug=&limit=` | Published entries of a type |
| GET | `/content/entries/public/:typeSlug/:entrySlug?ownerId=` | One published entry |

Route ordering: declare literal segments (`admin`, `public`) before `:id`.

### 4.3 Behaviour & validation

- **Type:** `name` required; `slug` auto-generated from name if omitted; unique per owner (`P2002` → `409`).
- **Field:** `label`, `type`, `required`, `sortOrder`, `options?` (string[] for `select`).
  On type update, fields are **replaced atomically** (`deleteMany` + `create`); existing field slugs are preserved for matching fields.
- **Entry:** `title` required; `slug` auto-generated from title if omitted; unique per type.
  `data` is validated per field type; **unknown keys are stripped**; only declared field slugs kept.
  Type checks: email regex, url regex, number, date, boolean, select ∈ options.
  `required` is enforced **only when `status: "published"`** (drafts may be incomplete).
  `publishedAt` set on publish, cleared on draft.
- **Delete type** cascades fields + entries.
- **Public** never exposes drafts; draft/missing entry → `404`.

### 4.4 File structure (mirrors `src/module/page/api`)

```text
Backend/src/module/cms/
├── api/
│   ├── content.controller.ts
│   ├── content.module.ts
│   ├── content.service.ts
│   ├── content.swagger.ts
│   ├── constants/content.constants.ts
│   ├── dto/
│   │   ├── create-content-type.dto.ts
│   │   ├── update-content-type.dto.ts
│   │   ├── content-field.dto.ts
│   │   ├── create-content-entry.dto.ts
│   │   ├── update-content-entry.dto.ts
│   │   └── public-content-query.dto.ts
│   ├── entities/content.entity.ts
│   ├── factory/content.factory.ts      (incl. slugify + field/entry mapping)
│   ├── interface/content.interface.ts
│   └── repository/content.repository.ts
└── docs/
    └── CONTENT_MODULE_PLAN.md
```

Register `ContentModule` in `src/app.module.ts` (after `PageModule`).

### 4.5 Verification

1. `cd Backend; npm run build` and `npm run lint`.
2. Run the migration.
3. Smoke-test via Swagger (`/api-docs`): create type → add fields → create draft/published entry →
   public list/detail; verify `401` without cookie, `409` on duplicate slug, `404` for drafts publicly.

---

## 5. Phase 2 — Page Builder "Collection" element

Lets the owner drop a content list onto a page they design.

### 5.1 Schema

- Add `collection` to `enum PageElementType`.
- Add to `model PageElement`:
  - `contentTypeId String?`
  - `layout        String?`  (`grid` | `list`)
  - `columns       Int?`     (2 | 3)
  - `limit         Int?`     (3 | 6)
- Migration: `add_page_element_collection`.

### 5.2 Dashboard builder

- New **"Collection ★"** chip in the Add bar (`PageBuilder.tsx`).
- `PageCanvas.tsx`: render `collection` elements as a dashed block containing cards.
- Properties bar for a selected collection: **Type** (content type), **Layout**, **Columns**, **Limit**.
- Collection block fetches `GET /content/entries/public?ownerId=&typeSlug=&limit=` (or a dedicated
  admin preview) to show live cards in the canvas.

> Prototype: `pagebuilder-preview.html` (repo root) demonstrates this exact UI and behaviour.

---

## 6. Phase 3 — Public Frontend rendering

### 6.1 Setup

- Add `react-router-dom`; wrap app in `BrowserRouter` (`Frontend/src/main.tsx`).
- Owner scoping: `VITE_OWNER_ID` appended as `?ownerId=` on every public API call.

### 6.2 Routes

| URL | Component | Data source |
|---|---|---|
| `/` and `/:pageSlug` | `PageRenderer` | `GET /pages/public?ownerId=` (published) |
| `/c/:typeSlug` | `CollectionList` | `GET /content/entries/public?ownerId=&typeSlug=` |
| `/c/:typeSlug/:entrySlug` | `EntryDetail` | `GET /content/entries/public/:typeSlug/:entrySlug?ownerId=` |
| `*` | `NotFound` | — |

### 6.3 Rendering flow

1. `PageRenderer` fetches published pages; renders Page Builder elements.
2. A `collection` element fetches published entries and renders **cards**, each wrapped in
   `<Link to={/c/${typeSlug}/${entrySlug}}>`.
3. Clicking a card is **client-side navigation** (no reload). `EntryDetail` reads the two params,
   fetches the entry, and renders each **field by its `type`**:
   `text` → paragraph, `richtext` → sanitized HTML, `image` → `<img>`, `number` → formatted,
   `date` → formatted, `boolean` → badge, `select` → badge, `email`/`url` → link.
   The field `label` is the visible label.
4. API `404` (draft/unpublished/missing) → `NotFound`.

### 6.4 SEO & hosting

- Set `<title>` + meta per route (react-helmet or a small effect).
- **SPA fallback** on the host: rewrite `/* → /index.html` (Nginx / Vercel / Netlify) so direct
  detail URLs load.

### 6.5 New frontend files

```text
Frontend/src/
├── router.tsx
└── features/public/
    ├── PageRenderer.tsx
    ├── CollectionBlock.tsx
    ├── EntryCard.tsx
    ├── EntryDetail.tsx
    ├── NotFound.tsx
    ├── renderField.tsx
    └── api.ts
```

> Prototype: `content-preview.html` (repo root) demonstrates cards + detail rendering.

---

## 7. End-to-end flow (author → public)

1. Owner: Dashboard → **Content** → create type → define fields.
2. Owner: add entries → **Publish** (drafts stay private).
3. Owner: Page Builder → design a page → drop a **Collection** block → pick the type.
4. Owner: **Publish** the page.
5. Public: page shows cards (published entries); clicking a card opens `/c/<type>/<entry>`.

---

## 8. Out of scope (for now)

- Content versions / history.
- Media library beyond the existing upload module.
- Pagination / infinite scroll on public lists.
- Taxonomy / relations between content types.
- SSR / Next.js public site (SPA chosen).
- Automated tests.

## 9. Build order

1. **Phase 1 — Backend content module** (Prisma + endpoints). ← start here
2. **Phase 2 — Page Builder Collection element** (schema + builder UI).
3. **Phase 3 — Public Frontend rendering** (router + generic renderer + detail navigation).

## 10. Prototypes (repo root)

- `content-preview.html` — public site: cards + detail rendering (Hybrid surfacing).
- `pagebuilder-preview.html` — Page Builder with the new Collection element.
