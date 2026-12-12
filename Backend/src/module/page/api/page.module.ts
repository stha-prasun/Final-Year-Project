import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/api/auth.module.js';
import { PAGE_REPOSITORY } from './constants/page.constants.js';
import { PageController } from './page.controller.js';
import { PageService } from './page.service.js';
import { PageRepository } from './repository/page.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [PageController],
  providers: [
    PageService,
    {
      provide: PAGE_REPOSITORY,
      useClass: PageRepository,
    },
  ],
})
export class PageModule {}
