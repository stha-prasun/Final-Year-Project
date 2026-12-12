import { Global, Module } from '@nestjs/common';
import { ImageService } from './services/image.service.js';
import { StorageModule } from './storage/storage.module.js';

@Global()
@Module({
  imports: [StorageModule],
  providers: [ImageService],
  exports: [ImageService, StorageModule],
})
export class CommonModule {}
