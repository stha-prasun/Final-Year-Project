import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalStorage } from './local.storage.js';
import { MinioStorage } from './minio.storage.js';
import { StorageProvider } from './storage.interface.js';

@Global()
@Module({
  providers: [
    {
      provide: StorageProvider,
      inject: [ConfigService],
      useFactory: (config: ConfigService): StorageProvider =>
        (config.get<string>('STORAGE_DRIVER') ?? 'local') === 'minio'
          ? new MinioStorage(config)
          : new LocalStorage(config),
    },
  ],
  exports: [StorageProvider],
})
export class StorageModule {}
