import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  BACKUP_MESSAGES,
  BACKUP_REPOSITORY,
} from './constants/backup.constants.js';
import type {
  BackupFile,
  BackupRepositoryContract,
} from './interface/backup.interface.js';
import {
  BackupRestoreEntity,
  BackupStatusEntity,
} from './entities/backup.entity.js';
import { BackupFactory } from './factory/backup.factory.js';

@Injectable()
export class BackupService {
  constructor(
    @Inject(BACKUP_REPOSITORY)
    private readonly backupRepository: BackupRepositoryContract,
  ) {}

  async getStatus(ownerId: string): Promise<BackupStatusEntity> {
    const [lastBackupAt, counts] = await Promise.all([
      this.backupRepository.findLastBackupAt(ownerId),
      this.backupRepository.countCurrent(ownerId),
    ]);

    return {
      lastBackupAt,
      counts,
    };
  }

  async exportBackup(
    ownerId: string,
  ): Promise<{ backup: BackupFile; filename: string }> {
    const exportedAt = new Date();
    const records = await this.backupRepository.findExportData(ownerId);
    const backup = BackupFactory.toBackup(records, exportedAt);

    await this.backupRepository.updateLastBackupAt(ownerId, exportedAt);

    return { backup, filename: this.buildFilename(exportedAt) };
  }

  async restore(
    ownerId: string,
    file?: Express.Multer.File,
  ): Promise<BackupRestoreEntity> {
    const backup = this.parseAndValidate(file);
    const { data } = backup;

    const contentTypes = BackupFactory.toContentTypeCreateModels(
      data.content?.types ?? [],
    );
    const pages = BackupFactory.toPageCreateModels(data.pages ?? []);
    const navbar = data.navbar
      ? BackupFactory.toNavbarCreateModel(data.navbar)
      : undefined;

    const counts = await this.backupRepository.restore(ownerId, {
      pages,
      contentTypes,
      navbar,
    });

    return { ...counts, restoredAt: new Date() };
  }

  private parseAndValidate(file?: Express.Multer.File): BackupFile {
    if (!file) {
      throw new BadRequestException(BACKUP_MESSAGES.FILE_REQUIRED);
    }

    try {
      return JSON.parse(file.buffer.toString('utf8')) as BackupFile;
    } catch {
      throw new BadRequestException(BACKUP_MESSAGES.INVALID_JSON);
    }
  }

  private buildFilename(exportedAt: Date): string {
    const timestamp = exportedAt
      .toISOString()
      .replace(/\.\d{3}Z$/, 'Z')
      .replace(/:/g, '-');

    return `tvashta-backup-${timestamp}.json`;
  }
}
