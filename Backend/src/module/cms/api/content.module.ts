import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/api/auth.module.js';
import { CONTENT_REPOSITORY } from './constants/content.constants.js';
import { ContentController } from './content.controller.js';
import { ContentService } from './content.service.js';
import { ContentRepository } from './repository/content.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [ContentController],
  providers: [
    ContentService,
    {
      provide: CONTENT_REPOSITORY,
      useClass: ContentRepository,
    },
  ],
})
export class ContentModule {}
