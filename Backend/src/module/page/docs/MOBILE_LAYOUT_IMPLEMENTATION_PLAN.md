# Page Builder — Mobile Layout Implementation Plan

## Goal

Add a **mobile layout** to the page builder. Each page element keeps its existing desktop
geometry (`x`, `y`, `width`, `height`) and gains optional mobile geometry (`mobileX`,
`mobileY`, `mobileWidth`, `mobileHeight`).

The mobile geometry is **derived automatically** from the desktop geometry by a uniform
scale-down (`s = 390 / canvasWidth`) rather than placed by hand. When the editor first enters
Mobile view, every element's scaled coordinates are computed, written into the four mobile
fields, and persisted. After that the user may nudge, resize, or keep the auto-generated
position per element.

- No new tables. Only four nullable columns on `page_elements`.
- The mobile canvas width is a fixed constant (390 px); the mobile canvas height is
  **derived** (scaled), not stored.
- Colors, borders, corner radius, text, and element type remain **shared** between desktop
  and mobile. Only geometry differs per device, and mobile geometry is an automatic scaled
  copy that the user may then adjust.
- Existing pages and elements keep working: `null` mobile values fall back to the scaled
  desktop geometry.
- This document is a plan only. No code is implemented yet.

## Current State

The page builder is a fixed-width, absolutely positioned canvas with a single coordinate set:

- `Backend/prisma/schema.prisma` — `PageElement` has only `x`, `y`, `width`, `height`.
- `Backend/prisma/schema.prisma` — `Page` has a single `canvasWidth` (default `1280`) and
  `canvasHeight` (default `1100`).
- `Dashboard/src/pages/PageBuilder.jsx` — `PAGE_WIDTH = 1280`; drag/drop and the X/Y/W/H
  inputs write directly to `element.x/y/width/height`; `toApiElement` serialises them.
- `Dashboard/src/components/PageBuilder/PageCanvas.jsx` — renders `left/top/width/minHeight`
  from those single values, with fixed Tailwind font-size classes per element type.
- `Dashboard/src/hooks/useGetPage.ts` and `Dashboard/src/redux/slices/pageSlice.ts` pass the
  API `page` object (including `elements`) straight into state, so new fields flow through
  with no change.
- `Backend/src/module/page/api/repository/page.repository.ts` spreads `input.elements`
  directly into Prisma `create`, so no repository change is required.
- `Frontend/` is still the Vite scaffold; there is no public page renderer yet.

## Decisions

- **Storage:** add `mobileX`, `mobileY`, `mobileWidth`, `mobileHeight` to `PageElement` as
  nullable `Int`. All four are `null` for elements that have not been derived/edited on mobile.
- **Auto-derivation (uniform scale):** mobile geometry is computed from desktop geometry with
  a single scale factor `s = MOBILE_CANVAS_WIDTH / page.canvasWidth` (390 / 1280 ≈ 0.305):

  ```
  mobileX      = round(x * s)
  mobileY      = round(y * s)
  mobileWidth  = max(1, round(width * s))
  mobileHeight = max(1, round(height * s))
  ```

  Because every value scales by the same `s`, an element that sits inside the desktop canvas
  always lands inside the mobile canvas. A safety clamp
  (`mobileX = clamp(mobileX, 0, 390 - mobileWidth)`) only guards elements that already
  overflowed desktop.
- **Fallback:** when a mobile field is `null`, the editor and renderer compute it from the
  desktop value using the same `s` formula (`mobileX ?? round(x * s)`, etc.). No
  migration-time backfill.
- **Mobile canvas:** fixed `MOBILE_CANVAS_WIDTH = 390`. The mobile canvas height is derived,
  not stored:

  ```
  mobileCanvasHeight = max(round(page.canvasHeight * s), tallestElementBottom)
  ```

  where `tallestElementBottom = max(mobileY + mobileHeight)` over elements. This grows the
  canvas if the user drags an element below the scaled height.
- **Seeding:** the first time the editor enters mobile mode, any element with a `null` mobile
  geometry is auto-derived with the `s` formula in local state; saving persists the values.
  Thereafter the fields are independent and directly editable on the mobile canvas.
- **Font scaling:** to keep the mobile view a faithful proportional mini-layout, element text
  must scale by the same `s`. `PageCanvas` renders mobile text at `baseFontSize * s` (the
  element-type base font sizes currently expressed as Tailwind classes must be given numeric
  values). Without this, scaled-down boxes would clip their unscaled text.
- **Shared properties:** only geometry is split per device. Text, colors, borders, radius,
  and type are shared.
- **No API shape change beyond element fields:** the update body gains four optional element
  fields; everything else is unchanged.

## Data Model

Modify `Backend/prisma/schema.prisma`:

```prisma
model PageElement {
  id              String          @id @default(uuid())
  pageId          String
  type            PageElementType
  text            String          @default("")
  x               Int             @default(0)
  y               Int             @default(0)
  width           Int
  height          Int
  mobileX         Int?            // NEW
  mobileY         Int?            // NEW
  mobileWidth     Int?            // NEW
  mobileHeight    Int?            // NEW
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

New migration (`Backend/prisma/migrations/<timestamp>_add_page_element_mobile_layout/migration.sql`):

```sql
ALTER TABLE "page_elements" ADD COLUMN "mobileX" INTEGER;
ALTER TABLE "page_elements" ADD COLUMN "mobileY" INTEGER;
ALTER TABLE "page_elements" ADD COLUMN "mobileWidth" INTEGER;
ALTER TABLE "page_elements" ADD COLUMN "mobileHeight" INTEGER;
```

All columns are nullable, so existing rows are unaffected.

## Files and Responsibilities

### Backend

1. **`prisma/schema.prisma`** — add the four nullable columns shown above.

2. **`prisma/migrations/<timestamp>_add_page_element_mobile_layout/migration.sql`** — the
   `ALTER TABLE ... ADD COLUMN` statements above.

3. **`api/dto/page-element.dto.ts`** — add optional fields:

   ```ts
   @IsOptional()
   @IsInt()
   @Min(0)
   mobileX?: number;

   @IsOptional()
   @IsInt()
   @Min(0)
   mobileY?: number;

   @IsOptional()
   @IsInt()
   @Min(1)
   mobileWidth?: number;

   @IsOptional()
   @IsInt()
   @Min(1)
   mobileHeight?: number;
   ```

   `mobileX/mobileY` use `@Min(0)` like `x/y`; `mobileWidth/mobileHeight` use `@Min(1)` like
   `width/height`.

4. **`api/interface/page.interface.ts`** — extend `PageElementWriteModel`:

   ```ts
   mobileX: number | null;
   mobileY: number | null;
   mobileWidth: number | null;
   mobileHeight: number | null;
   ```

5. **`api/entities/page.entity.ts`** — extend `PageElementEntity`:

   ```ts
   mobileX!: number | null;
   mobileY!: number | null;
   mobileWidth!: number | null;
   mobileHeight!: number | null;
   ```

6. **`api/factory/page.factory.ts`** — map the four fields in both directions:

   - `toElementEntity`: `mobileX: element.mobileX`, `mobileY: element.mobileY`,
     `mobileWidth: element.mobileWidth`, `mobileHeight: element.mobileHeight`.
   - `toElementWriteModel`: `mobileX: dto.mobileX ?? null`, `mobileY: dto.mobileY ?? null`,
     `mobileWidth: dto.mobileWidth ?? null`, `mobileHeight: dto.mobileHeight ?? null`.

7. **`api/repository/page.repository.ts`** — no change. It already spreads `input.elements`
   into Prisma `create` / `deleteMany + create`.

8. **`api/page.swagger.ts`** — optionally document `mobileX`, `mobileY`, `mobileWidth`,
   `mobileHeight` in `elementSchema` (nullable integers, examples matching the scaled
   values).

### Dashboard (editor)

9. **`Dashboard/src/components/PageBuilder/PageCanvas.jsx`**

   - Add a `device` prop (`'desktop' | 'mobile'`).
   - In `elementStyle`, select the active geometry:
     - desktop → `x`, `y`, `width`, `height`
     - mobile → `mobileX ?? round(x * s)`, `mobileY ?? round(y * s)`,
       `mobileWidth ?? max(1, round(width * s))`, `mobileHeight ?? max(1, round(height * s))`
   - Scale mobile text: replace the fixed Tailwind font-size classes with numeric base font
     sizes per element type, and apply `fontSize: base * s` inline when `device === 'mobile'`.
   - Canvas width comes from the `width` prop (the parent passes the 390 constant in mobile
     mode); height is the derived mobile canvas height in mobile mode, `page.canvasHeight`
     on desktop.

10. **`Dashboard/src/pages/PageBuilder.jsx`**

    - Add `const MOBILE_CANVAS_WIDTH = 390`.
    - Add `const [device, setDevice] = useState('desktop')`.
    - Add a **Desktop / Mobile** toggle in the top toolbar (near the page-size label at
      ~line 386), styled like the existing `TOPBAR_BUTTON`.
    - Add a helper `deriveMobileGeometry(element, desktopWidth)` implementing the `s` formula
      above (returns `{ mobileX, mobileY, mobileWidth, mobileHeight }`); reuse it anywhere the
      scaled values are needed.
    - Coordinate accessors: a small helper resolves the active keys by device, e.g.
      `xKey = device === 'mobile' ? 'mobileX' : 'x'`, and the same for `y`, `width`, `height`.
    - `elementStyle` source: pass `device`, `mobileCanvasWidth`, and the derived mobile canvas
      height so `PageCanvas` renders the right geometry and canvas size.
    - `startMove`, `handleDrop`, `addAtCenter`, and the X/Y/W/H property inputs write to the
      active device keys. W/H in mobile mode edit `mobileWidth/mobileHeight`.
    - `addElement`: write desktop (`x/y`) from the drop point, then set the mobile geometry via
      `deriveMobileGeometry(...)` so the new element is positioned on both devices.
    - On switching to mobile, derive any `null` mobile geometry in local state using the `s`
      formula (not clamping), then persist on save. The user can then edit freely.
    - `toApiElement`: include `mobileX`, `mobileY`, `mobileWidth`, `mobileHeight`
      (`null` when unset).
    - The `setPage(elements... { ...element })` load mapping already preserves new fields.
    - Header label: show `Mobile canvas 390 px` vs `Desktop page 1280 × …`.

11. **`Dashboard/src/hooks/useGetPage.ts` / `Dashboard/src/redux/slices/pageSlice.ts`** — no
    change; elements (with new fields) pass through.

### Public renderer (future)

12. **`Frontend/`** — the page renderer is not built yet. When it is, below the responsive
    breakpoint it must render a 390 px-wide mobile canvas using the stored mobile geometry,
    falling back to the `s`-scaled desktop values when a field is `null`
    (`mobileX ?? round(x * s)`, etc.), with text scaled by `s`. The derived mobile canvas
    height is used as the page height. Above the breakpoint it renders the desktop canvas.
    This is the same rule the editor preview uses, so document it alongside that renderer.

## API Contract

`PATCH /api/v1/pages/:id` element objects gain four optional fields:

```json
{
  "type": "heading",
  "text": "About us",
  "x": 120,
  "y": 100,
  "width": 540,
  "height": 120,
  "mobileX": 37,
  "mobileY": 30,
  "mobileWidth": 165,
  "mobileHeight": 37,
  "backgroundColor": null,
  "textColor": null,
  "borderColor": null,
  "borderWidth": null,
  "cornerRadius": null,
  "src": null,
  "alt": null,
  "href": null
}
```

- All four mobile fields are optional and nullable.
- Omitting them writes `null` (via the factory default) under the current full-replace
  element write strategy; `null` means "not yet derived" and consumers fall back to the
  `s`-scaled desktop geometry.
- Responses include the four fields on every element.

## Edge Cases and Fallbacks

- **Existing pages:** all mobile fields are `null` until the editor enters Mobile view; the
  editor and renderer fall back to `s`-scaled desktop geometry, so the mobile page is already
  proportionally correct before anyone edits it.
- **Element wider than 390 px:** cannot happen after scaling — `width <= canvasWidth` implies
  `mobileWidth = width * s <= 390`. The safety clamp only affects elements that already
  overflowed the desktop canvas.
- **Text clipping:** the reason `PageCanvas` scales mobile font sizes by `s`; without it,
  scaled-down boxes would clip unscaled text.
- **Small text tradeoff:** a faithful uniform scale renders body text at ~30% size. This is
  expected; readability requires manual edits or a future stacking layout.
- **Full element replace:** the current update strategy replaces all elements, so mobile
  fields must be included in every save payload to avoid being cleared to `null`.
- **No backfill migration:** deliberate, to keep the migration trivial and non-destructive.

## Implementation Order

1. `prisma/schema.prisma` — add the four columns.
2. Create the migration and run `npx prisma migrate dev` (or generate the SQL manually).
3. `dto/page-element.dto.ts` — add validators.
4. `interface/page.interface.ts` + `entities/page.entity.ts` — add fields.
5. `factory/page.factory.ts` — map fields in both directions.
6. `page.swagger.ts` — document the fields (optional).
7. `Dashboard/src/components/PageBuilder/PageCanvas.jsx` — device-aware styling + `s`-scaled
   mobile font sizes.
8. `Dashboard/src/pages/PageBuilder.jsx` — device toggle, `deriveMobileGeometry` helper,
   auto-seed on entering Mobile, coordinate accessors, save payload.
9. Run `npm run build` / `npm run lint` in `Backend` and `Dashboard`.

## Verification

1. `npx prisma migrate dev` applies cleanly and existing rows stay valid.
2. `npm run build` and `npm run lint` in `Backend`.
3. `npm run build` / `npm run lint` in `Dashboard`.
4. In the editor:
   - Switch to **Mobile**; elements appear as a proportional scaled-down copy of desktop
     (`(200,100)` → ~`(61,30)`) and stay within the 390 canvas.
   - Text scales down with the boxes (no clipping/overflow).
   - Drag an element on the mobile canvas; mobile X/Y change but desktop X/Y stay unchanged.
   - Edit text/colors; the change reflects on both devices.
   - Save; reload; mobile positions persist and desktop positions are unchanged.
5. API check: `GET /api/v1/pages/admin/:id` returns `mobileX/mobileY/mobileWidth/
   mobileHeight` on elements.
6. Confirm an element with `null` mobile geometry still renders at its `s`-scaled position
   (not its raw desktop position).

## Out of Scope

- A stored mobile canvas height/background field (height is derived, not stored).
- Tablet or additional breakpoints.
- Auto-reflow / stacking of desktop elements into a mobile column (the auto layout is a
  uniform scale-down, not a reflow).
- Live preview device emulation beyond the 390 px canvas.
- Per-device overrides for colors, borders, radius, text, or type.
- The public `Frontend/` renderer itself (documented for when it is built).
- Automated tests.
