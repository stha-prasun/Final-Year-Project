# Backup and Restore Module - Implementation Plan

Backend-only implementation of downloadable backups and restorable snapshots for an authenticated user's site data.

The Dashboard page (`Dashboard/src/pages/Backup.tsx`) is already static and is not part of this work. It defines the expected feature shape:

- Optional backup sections for **Pages**, **Content**, and **Navbar**
- A single downloadable JSON backup file
- A "Last backup" status
- Uploading a backup file and previewing its contents before restoring

---

## 1. Confirmed Decisions

| Decision | Choice |
|---|---|
| Sections | Pages, Content, Navbar |
| Uploaded media | **Not included**. Image URLs stored in records are kept as strings; image binaries are not backed up. |
| Restore behavior | **Replace the selected sections**; unselected sections are untouched. |
| Identity | Ownership always comes from the authenticated user (`JwtAuthGuard` / `access_token` cookie). |
| Last backup tracking | Add nullable `User.lastBackupAt` in Prisma with a migration. |
| Backup portability | No database IDs, `ownerId`, credentials, or reset tokens in the file. References use slugs. |
| Atomicity | Restore runs in a single Prisma transaction. |

---

## 2. API

All routes live under `/api/v1/backup` and require authentication.

### `GET /api/v1/backup?include=pages,content,navbar`

Downloads a JSON backup for the current user.

- `include` is optional. When omitted, all three sections are included.
- Accepts a comma-separated list of `pages`, `content`, and `navbar`.
- An empty or invalid section list returns `400`.
- Only the current user's records are exported.
- Includes both draft and published records.

Response headers:

```text
Content-Type: application/json; charset=utf-8
Content-Disposition: attachment; filename="tvashta-backup-YYYY-MM-DDTHH-mm-ssZ.json"
Cache-Control: no-store
```

The timestamp in the filename is generated on the server. After the payload is built, update `User.lastBackupAt`.

### `GET /api/v1/backup/status`

Returns the data needed for the status area:

```json
{
  "success": true,
  "status": {
    "lastBackupAt": "2026-12-29T10:30:00.000Z",
    "supportedVersion": 1,
    "counts": {
      "pages": 5,
      "contentTypes": 2,
      "contentEntries": 12,
      "navbarItems": 5
    }
  }
}
```

`lastBackupAt` is `null` if the user has never downloaded a backup.

### `POST /api/v1/backup/preview`

Accepts `multipart/form-data` with a `file` field containing a backup JSON file.

- Parses and fully validates the file.
- Does not modify any data.
- Returns backup metadata, section counts, a summary of the current data that would be replaced, and any warnings.

Example response:

```json
{
  "success": true,
  "preview": {
    "formatVersion": 1,
    "exportedAt": "2026-12-29T10:30:00.000Z",
    "included": ["pages", "content", "navbar"],
    "counts": {
      "pages": 5,
      "pageElements": 18,
      "contentTypes": 2,
      "contentFields": 7,
      "contentEntries": 12,
      "navbarItems": 5
    },
    "currentCounts": {
      "pages": 6,
      "contentTypes": 2,
      "contentEntries": 14,
      "navbarItems": 4
    },
    "warnings": []
  }
}
```

### `POST /api/v1/backup/restore`

Accepts the same `multipart/form-data` `file` upload.

- Re-runs all validation rather than relying on a previous preview.
- Applies the backup atomically.
- Returns a restore summary with restored counts and `restoredAt`.

Example response:

```json
{
  "success": true,
  "message": "Backup restored successfully",
  "restored": {
    "pages": 5,
    "contentTypes": 2,
    "contentEntries": 12,
    "navbarItems": 5,
    "restoredAt": "2026-12-29T10:35:00.000Z"
  }
}
```

Preview and restore are stateless: the file is uploaded again for restore. No server-side temporary backup file or token is required.

---

## 3. Backup File Format

```json
{
  "format": "tvashta-backup",
  "version": 1,
  "exportedAt": "2026-12-29T10:30:00.000Z",
  "included": ["pages", "content", "navbar"],
  "data": {
    "pages": [
      {
        "title": "Home",
        "slug": "home",
        "description": "",
        "metaTitle": "",
        "metaDescription": "",
        "status": "published",
        "noindex": false,
        "canvasWidth": 1280,
        "canvasHeight": 1100,
        "canvasBackground": "#FFFFFF",
        "publishedAt": "2026-12-20T09:00:00.000Z",
        "createdAt": "2026-12-18T09:00:00.000Z",
        "updatedAt": "2026-12-20T09:00:00.000Z",
        "elements": [
          {
            "type": "collection",
            "contentTypeSlug": "blog-posts",
            "x": 0,
            "y": 0,
            "width": 640,
            "height": 400
          }
        ]
      }
    ],
    "content": {
      "types": [
        {
          "name": "Blog posts",
          "slug": "blog-posts",
          "createdAt": "2026-12-18T09:00:00.000Z",
          "updatedAt": "2026-12-18T09:00:00.000Z",
          "fields": [
            {
              "label": "Title",
              "slug": "title",
              "type": "text",
              "required": true,
              "options": null,
              "sortOrder": 0
            }
          ],
          "entries": [
            {
              "title": "First post",
              "slug": "first-post",
              "status": "published",
              "data": {
                "title": "First post"
              },
              "publishedAt": "2026-12-20T09:00:00.000Z",
              "createdAt": "2026-12-20T09:00:00.000Z",
              "updatedAt": "2026-12-20T09:00:00.000Z"
            }
          ]
        }
      ]
    },
    "navbar": {
      "brand": "Tvashta",
      "logo": "",
      "align": "flex-end",
      "bg": "#ffffff",
      "fg": "#1f2b26",
      "accent": "#fac461",
      "createdAt": "2026-12-18T09:00:00.000Z",
      "updatedAt": "2026-12-18T09:00:00.000Z",
      "items": [
        {
          "type": "link",
          "label": "Home",
          "url": "/",
          "sortOrder": 0,
          "children": []
        }
      ]
    }
  }
}
```

### Format rules

- `format` must be `"tvashta-backup"`.
- `version` must be a supported version (`1` initially).
- `included` lists the sections present in `data`.
- Sections not included are omitted from `data` (or absent).
- No `id`, `ownerId`, `navbarId`, `pageId`, `contentTypeId`, `itemId`, or user fields are exported.
- Page elements that reference a content type expose `contentTypeSlug` instead of `contentTypeId`.
- Content entries are nested under their content type and are identified by their entry slug.
- Navbar items contain a nested `children` array.
- Timestamps are ISO strings and are preserved on restore.
- `ContentEntry.data` and field `options` are exported as stored JSON.
- Backups never contain passwords, password reset tokens, or user account records.

---

## 4. Export Flow

For the authenticated owner, within a consistent read transaction:

1. Query the user's pages with elements, ordered deterministically.
2. Query the user's content types with fields and entries, ordered deterministically.
3. Query the user's navbar with items and children, ordered by `sortOrder`.
4. Build maps from content-type ID to slug so page elements can be exported with `contentTypeSlug`.
5. Run the factory to produce the versioned backup object, excluding IDs and ownership fields.
6. Serialize the backup.
7. Update `User.lastBackupAt`.
8. Return the file with download headers.

No server-side backup artifact is stored.

---

## 5. Restore Rules

Restore is a **replace** of the selected sections for the current user.

### Section behavior

- **Pages present in backup**
  - Delete all of the current user's pages (page elements cascade).
  - Create the backup's pages with fresh IDs and their nested elements.
  - Preserve page fields and timestamps from the backup.
- **Content present in backup**
  - Delete all of the current user's content types (fields and entries cascade).
  - Create the backup's content types with fresh IDs, nested fields, and nested entries.
  - Preserve entry data and timestamps.
- **Navbar present in backup**
  - Replace the current user's navbar, including items and child items, with the backup navbar.
- **Section absent from backup**
  - Leave the current user's data for that section completely untouched.
- **Empty section array**
  - Treated as an intentional empty snapshot and removes existing data for that section.

### Reference handling

- Content-type references are resolved by slug, never by trusting IDs from the file.
- If both pages and content are restored, page collection elements are linked to the newly created content types by slug.
- If only pages are restored, collection elements are linked to the user's existing content types by slug.
- If only content is restored, existing page collection elements referencing replaced content types are remapped to the newly created content-type IDs by slug.
- If a referenced content-type slug no longer exists, the binding is cleared and the preview reports a warning.

### Atomicity

The entire restore runs inside one Prisma transaction:

- Deletions and inserts happen together.
- Any validation, database, or unique-constraint error rolls back the whole operation.
- The user's data is never left partially restored.

Uploaded image files are never touched or deleted. Image URL strings inside page, navbar, and content records are restored as-is.

---

## 6. Validation and Security

### Authentication and authorization

- `JwtAuthGuard` on every endpoint.
- All reads, replacements, and writes use the authenticated user's ID.
- Any owner-like field in the uploaded file is rejected by allowlist validation or ignored; it is never used as the target owner.

### File validation

- Require a file upload and reject missing or empty files.
- Maximum file size: 10 MB, defined in constants.
- Parse JSON safely and catch syntax errors.
- Require a plain object root with the expected format marker.
- Reject unsupported format versions.
- Validate every section and field against an allowlist matching the existing page, content, and navbar constraints:
  - Page status enum, element types, dimensions, colors, and metadata
  - Content field types, field/type/entry status enums, required flags, and sort order
  - Navbar colors, alignment, item types, labels, and URLs
  - Valid ISO dates and valid JSON objects for entry data
- Reject duplicate page slugs, duplicate content-type slugs, duplicate field slugs per type, and duplicate entry slugs per type.
- Reject unknown top-level properties and unknown nested properties.
- Mirror the existing create/update DTO constraints so a restore cannot insert data the normal API would reject.

### Other safeguards

- No file is written to disk during upload; parsing happens in memory.
- Download filename is generated server-side and contains no user input.
- Backups are scoped to one user, so a restore cannot affect another user's records.
- No database IDs are trusted from the uploaded file, avoiding cross-owner ID collisions.

---

## 7. Backend Structure

Follow the `Backend/src/module/auth/api` layout.

```text
Backend/src/module/backup/
  api/
    backup.module.ts
    backup.controller.ts
    backup.service.ts
    backup.swagger.ts
    constants/
      backup.constants.ts
    dto/
      backup-query.dto.ts
      restore-backup.dto.ts
    entities/
      backup.entity.ts
    factory/
      backup.factory.ts
    interface/
      backup.interface.ts
    repository/
      backup.repository.ts
  docs/
    BACKUP_IMPLEMENTATION_PLAN.md
```

### Responsibilities

- **`backup.constants.ts`**
  - Repository injection token
  - Section names
  - Format name and supported version
  - Maximum file size
  - Error and success messages

- **`backup.interface.ts`**
  - `BackupRepositoryContract`
  - Export record types
  - Backup file interfaces
  - Preview and restore summary types

- **`backup.repository.ts`**
  - Owner-scoped export queries
  - Status/count queries and `lastBackupAt` read/update
  - Transactional restore operations
  - Content-type ID/slug remapping for existing page elements

- **`backup.factory.ts`**
  - Database records to portable backup format
  - Backup format to Prisma create models with fresh IDs
  - Count calculations and summary objects
  - Reference resolution by slug

- **`backup.service.ts`**
  - Section parsing/defaulting
  - JSON file parsing and validation
  - Preview generation
  - Backup generation
  - Restore orchestration
  - Mapping errors to `BadRequestException` with clear messages

- **`backup.controller.ts`**
  - `GET /backup`
  - `GET /backup/status`
  - `POST /backup/preview`
  - `POST /backup/restore`
  - Auth guard, multipart file handling, download headers

- **`backup.swagger.ts`**
  - Swagger decorators for all endpoints in the existing style

- **`backup.module.ts`**
  - Imports `AuthModule`
  - Registers controller, service, and repository provider via the injection token

---

## 8. Other Changes

### Prisma

Add to `User` in `Backend/prisma/schema.prisma`:

```prisma
lastBackupAt DateTime?
```

Create a migration for the new nullable column.

### App wiring

- Register `BackupModule` in `src/app.module.ts`.

### CORS

In `src/main.ts`, expose `Content-Disposition` from CORS so the Dashboard can read the suggested download filename when it is later connected:

```ts
app.enableCors({
  origin: frontendUrls,
  credentials: true,
  exposedHeaders: ['Content-Disposition'],
});
```

### Dependencies

No new packages are required. Multer is provided by `@nestjs/platform-express`, and `class-validator` / `class-transformer` are already installed.

---

## 9. Tests and Verification

Add focused tests covering:

- Backup factory strips IDs, owner fields, and sensitive data.
- `include` filtering exports only selected sections.
- Backup format validation rejects malformed JSON, unsupported versions, missing fields, invalid enums, and duplicate slugs.
- Preview does not mutate data.
- Restore replaces only selected sections.
- Content-only restore remaps existing page collection references.
- Page-only restore resolves content-type slugs against existing types.
- Unresolved content references produce warnings and clear bindings.
- Repository transaction failure rolls back all restore changes.
- Unauthenticated requests are rejected.
- Backup → restore round-trip produces equivalent data.

Run after implementation:

```bash
npm run build
npm run lint
npm run test
```

---

## 10. Out of Scope

- Dashboard API integration or UI changes
- Backing up or restoring uploaded image binaries
- Scheduled or automatic backups
- Server-side backup storage or backup history
- Restoring specific pages, entries, or navbar items individually
- Merge/upsert restore mode
- Changes to public site endpoints
