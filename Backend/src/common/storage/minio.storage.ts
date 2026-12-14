import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import {
  StorageProvider,
  type StoredFile,
  type UploadFile,
} from './storage.interface.js';
import { buildObjectKey } from './storage.utils.js';

export class MinioStorage extends StorageProvider {
  private readonly client: Client;
  private readonly bucket: string;
  private readonly publicUrl: string;
  private ready?: Promise<void>;

  constructor(config: ConfigService) {
    super();
    this.bucket = config.get<string>('MINIO_BUCKET') ?? 'uploads';
    this.publicUrl = (
      config.get<string>('MINIO_PUBLIC_URL') ??
      `http://${config.get<string>('MINIO_ENDPOINT') ?? 'localhost'}:${config.get<string>('MINIO_PORT') ?? 9000}`
    ).replace(/\/$/, '');
    this.client = new Client({
      endPoint: config.get<string>('MINIO_ENDPOINT') ?? 'localhost',
      port: Number(config.get<string>('MINIO_PORT') ?? 9000),
      useSSL: config.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: config.get<string>('MINIO_ACCESS_KEY') ?? 'minioadmin',
      secretKey: config.get<string>('MINIO_SECRET_KEY') ?? 'minioadmin',
    });
  }

  async upload(file: UploadFile): Promise<StoredFile> {
    await this.ensureReady();

    const key = buildObjectKey(file.filename, file.ownerId);
    await this.client.putObject(
      this.bucket,
      key,
      file.buffer,
      file.buffer.length,
      {
        'Content-Type': file.mimetype,
      },
    );

    return { key, url: `${this.publicUrl}/${this.bucket}/${key}` };
  }

  private ensureReady(): Promise<void> {
    this.ready ??= this.initBucket();
    return this.ready;
  }

  private async initBucket(): Promise<void> {
    if (!(await this.client.bucketExists(this.bucket))) {
      await this.client.makeBucket(this.bucket);
    }

    await this.client.setBucketPolicy(
      this.bucket,
      JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${this.bucket}/*`],
          },
        ],
      }),
    );
  }
}
