# Navbar Module

Stores and serves the single global navbar configuration used by the dashboard navbar builder.

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/navbar` | Public | Returns the stored navbar, or a built-in default when none exists. |
| `PUT` | `/api/v1/navbar` | `access_token` cookie | Replaces the whole navbar in one transaction. |

Both endpoints return a `{ success, ... }` envelope. `GET` returns `{ success, navbar }`; `PUT` returns `{ success, message, navbar }`.

## Structure

```
src/module/navbar/
├── api/
│   ├── navbar.controller.ts
│   ├── navbar.module.ts
│   ├── navbar.service.ts
│   ├── navbar.swagger.ts
│   ├── constants/navbar.constants.ts
│   ├── dto/
│   │   ├── update-navbar.dto.ts
│   │   ├── navbar-item.dto.ts
│   │   └── navbar-item-child.dto.ts
│   ├── entities/navbar.entity.ts
│   ├── factory/navbar.factory.ts
│   ├── interface/navbar.interface.ts
│   └── repository/navbar.repository.ts
└── docs/
    ├── NAVBAR_IMPLEMENTATION_PLAN.md
    └── NAVBAR_MODULE.md
```

## Storage

- `Navbar` is a singleton row with the fixed id `"main"`.
- `NavbarItem` stores its display order in `sortOrder`, which is provided explicitly per item on save and must be unique.
- `NavbarItemChild` stores dropdown children, ordered by `sortOrder`.
- `PUT` upserts the header, deletes the existing items (children cascade), and recreates the items and children inside one transaction. Items are returned ordered by `sortOrder`.

## Validation

- `brand` and labels are non-empty and length limited.
- `align` is one of `flex-start`, `center`, `flex-end`.
- Colors must be six-digit hex values.
- Each item's `sortOrder` is a non-negative integer and must be unique across items.
- URLs are checked by `IsSafeNavUrl`, which rejects `javascript:`, `data:`, and `vbscript:` schemes.
- Dropdowns need at least one child.

## Auth

`PUT` uses `JwtAuthGuard` from the auth module, which reads the `access_token` cookie. `cookie-parser` is registered in `main.ts` so the guard can read cookies.

## Out of scope

- Logo upload or image processing (the `logo` field is stored as a plain string).
- Multiple navbars or per-user configurations.
