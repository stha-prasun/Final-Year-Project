import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/api/auth.module.js';
import { DOMAIN_REPOSITORY } from './constants/domain.constants.js';
import { DomainController } from './domain.controller.js';
import { DomainService } from './domain.service.js';
import { DomainRepository } from './repository/domain.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [DomainController],
  providers: [
    DomainService,
    {
      provide: DOMAIN_REPOSITORY,
      useClass: DomainRepository,
    },
  ],
})
export class DomainModule {}
