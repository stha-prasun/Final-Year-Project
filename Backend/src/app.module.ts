import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './common/common.module.js';
import { PrismaModule } from './module/prisma/prisma.module.js';
import { AuthModule } from './module/auth/api/auth.module.js';
import { NavbarModule } from './module/navbar/api/navbar.module.js';
import { PageModule } from './module/page/api/page.module.js';
import { ContentModule } from './module/cms/api/content.module.js';
import { UploadModule } from './module/upload/api/upload.module.js';
import { BackupModule } from './module/backup/api/backup.module.js';
import { DomainModule } from './module/domain/api/domain.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CommonModule,
    PrismaModule,
    AuthModule,
    NavbarModule,
    PageModule,
    ContentModule,
    UploadModule,
    BackupModule,
    DomainModule,
  ],
})
export class AppModule {}
