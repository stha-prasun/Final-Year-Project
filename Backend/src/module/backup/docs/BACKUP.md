# Backup and Restore

The backup module lets a logged-in user download their database data as a JSON file and upload that file later to restore it.

It backs up database records only: pages, content types, content entries, and the navbar. Uploaded media files are not included.

## Endpoints

All routes are under `/api/v1/backup` and require authentication.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/backup` | Download a backup JSON file |
| `GET` | `/backup/status` | Get the last backup time and current record counts |
| `POST` | `/backup/restore` | Upload a backup file and restore it |

## Export flow

1. The request reaches `BackupController.download`.
2. `BackupService.exportBackup` asks `BackupRepository.findExportData` for all data owned by the logged-in user.
3. `BackupFactory.toBackup` converts database records into a backup object.
4. The user's `lastBackupAt` timestamp is updated.
5. The JSON is returned as a download named `tvashta-backup-<timestamp>.json`.

The exported data includes:

- All pages and their page elements.
- All content types, fields, and entries.
- The navbar, its items, and item children.
- IDs and timestamps for every record.

If the user has no navbar, export adds a default navbar so the backup always has one.

### Backup file shape

```json
{
  "exportedAt": "2026-12-29T10:30:00.000Z",
  "data": {
    "pages": [
      {
        "id": "...",
        "title": "Home",
        "slug": "home",
        "elements": []
      }
    ],
    "content": {
      "types": [
        {
          "id": "...",
          "name": "Blog",
          "slug": "blog",
          "fields": [],
          "entries": []
        }
      ]
    },
    "navbar": {
      "id": "...",
      "brand": "My Site",
      "items": []
    }
  }
}
```

## Restore flow

1. The client uploads the JSON file as a multipart form field named `file`.
2. `FileInterceptor` reads the file and enforces the 10 MB size limit.
3. `BackupService.restore` checks that a file exists and parses it as JSON.
4. `BackupFactory` converts the backup JSON into create models and turns timestamp strings back into `Date` values.
5. `BackupRepository.restore` deletes the logged-in user's existing navbars, pages, and content types.
6. The repository inserts the backup records with their original IDs using flat `createMany` calls:
   - content types
   - content fields
   - content entries
   - pages
   - page elements
   - navbar, navbar items, and navbar item children
7. The API returns counts for the restored records and the restore time.

## Important behavior

- Restore is a full replacement. Existing data owned by the logged-in user is deleted before the backup is inserted.
- The logged-in user always becomes the owner of restored records. A backup cannot restore data into another user's account.
- Stored IDs are kept so relationships between pages, elements, content types, entries, navbars, and children remain valid.
- Missing optional backup sections become empty data. For example, no page list means no pages are restored.
- The restore checks that the file exists and is valid JSON. It does not check a backup version or format marker.
- Restore is not wrapped in a database transaction. If a step fails midway, earlier deletes or inserts remain.
- The `status` endpoint reports the last export time along with current counts for pages, content types, content entries, and navbar items.

## Main files

| File | Responsibility |
| --- | --- |
| `backup.controller.ts` | Routes, auth guard, file upload handling |
| `backup.service.ts` | Export, restore, status logic |
| `backup.repository.ts` | Database reads, deletes, and inserts |
| `backup.factory.ts` | Converts between database records and backup JSON |
| `interface/backup.interface.ts` | Types for backup data and models |
| `constants/backup.constants.ts` | File field name, size limit, and messages |
