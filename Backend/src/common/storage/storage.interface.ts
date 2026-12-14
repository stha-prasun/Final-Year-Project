export interface UploadFile {
  buffer: Buffer;
  filename: string;
  mimetype: string;
  ownerId?: string;
}

export interface StoredFile {
  key: string;
  url: string;
}

export abstract class StorageProvider {
  abstract upload(file: UploadFile): Promise<StoredFile>;
}
