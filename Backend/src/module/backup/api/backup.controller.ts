import {
  Controller,
  Get,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '../../auth/api/guards/jwt-auth.guard.js';
import { BackupService } from './backup.service.js';
import {
  ApiBackupStatus,
  ApiDownloadBackup,
  ApiRestoreBackup,
} from './backup.swagger.js';
import {
  BACKUP_FILE_FIELD,
  BACKUP_MESSAGES,
  MAX_BACKUP_FILE_SIZE_BYTES,
} from './constants/backup.constants.js';

@Controller('backup')
export class BackupController {
  constructor(private readonly backupService: BackupService) {}

  @ApiDownloadBackup()
  @UseGuards(JwtAuthGuard)
  @Get()
  async download(
    @Req() request: AuthenticatedRequest,
    @Res() res: Response,
  ): Promise<void> {
    const { backup, filename } = await this.backupService.exportBackup(
      request.user.sub,
    );

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store');

    res.json(backup);
  }

  @ApiBackupStatus()
  @UseGuards(JwtAuthGuard)
  @Get('status')
  async status(@Req() request: AuthenticatedRequest) {
    return {
      success: true,
      status: await this.backupService.getStatus(request.user.sub),
    };
  }

  @ApiRestoreBackup()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor(BACKUP_FILE_FIELD, {
      limits: { fileSize: MAX_BACKUP_FILE_SIZE_BYTES },
    }),
  )
  @Post('restore')
  async restore(
    @Req() request: AuthenticatedRequest,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return {
      success: true,
      message: BACKUP_MESSAGES.RESTORED,
      restored: await this.backupService.restore(request.user.sub, file),
    };
  }
}
