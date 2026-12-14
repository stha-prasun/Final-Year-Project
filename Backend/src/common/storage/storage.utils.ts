import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';

export function buildObjectKey(filename: string, ownerId?: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const ext = extname(filename)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '');
  const key = `${year}/${month}/${randomUUID()}${ext}`;

  return ownerId ? `${ownerId}/${key}` : key;
}
