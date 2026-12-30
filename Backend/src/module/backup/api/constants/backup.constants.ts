export const BACKUP_REPOSITORY = Symbol('BACKUP_REPOSITORY');

export const BACKUP_FILE_FIELD = 'file';

export const MAX_BACKUP_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export const BACKUP_MESSAGES = {
  FILE_REQUIRED: 'No backup file provided',
  INVALID_JSON: 'Backup file contains invalid JSON',
  RESTORED: 'Backup restored successfully',
} as const;
