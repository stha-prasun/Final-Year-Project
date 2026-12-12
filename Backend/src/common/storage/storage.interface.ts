export interface UploadFile {
  buffer: Buffer;
  filename: string;
  mimetype: string;
}

export interface StoredFile {
  key: string;
  url: string;
}

export abstract class StorageProvider {
  abstract upload(file: UploadFile): Promise<StoredFile>;
}
