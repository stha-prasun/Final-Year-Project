import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { ConfigService } from '@nestjs/config';
import {
  StorageProvider,
  type StoredFile,
  type UploadFile,
} from './storage.interface.js';
import { buildObjectKey } from './storage.utils.js';

export class LocalStorage extends StorageProvider {
  private readonly dir: string;
  private readonly publicUrl: string;

  constructor(config: ConfigService) {
    super();
    this.dir = resolve(config.get<string>('UPLOAD_DIR') ?? 'uploads');
    this.publicUrl = (
      config.get<string>('UPLOAD_PUBLIC_URL') ??
      `http://localhost:${config.get<string>('PORT') ?? 8000}/uploads`
    ).replace(/\/$/, '');
  }

  async upload(file: UploadFile): Promise<StoredFile> {
    const key = buildObjectKey(file.filename, file.ownerId);
    const target = join(this.dir, key);

    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, file.buffer);

    return { key, url: `${this.publicUrl}/${key}` };
  }
}
