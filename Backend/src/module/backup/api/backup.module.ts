import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/api/auth.module.js';
import { BackupController } from './backup.controller.js';
import { BackupService } from './backup.service.js';
import { BACKUP_REPOSITORY } from './constants/backup.constants.js';
import { BackupRepository } from './repository/backup.repository.js';

@Module({
  imports: [AuthModule],
  controllers: [BackupController],
  providers: [
    BackupService,
    {
      provide: BACKUP_REPOSITORY,
      useClass: BackupRepository,
    },
  ],
})
export class BackupModule {}
