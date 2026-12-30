import type {
  BackupCurrentCounts,
  BackupRestoreSummary,
  BackupStatus,
} from '../interface/backup.interface.js';

export class BackupCurrentCountsEntity implements BackupCurrentCounts {
  pages!: number;
  contentTypes!: number;
  contentEntries!: number;
  navbarItems!: number;
}

export class BackupStatusEntity implements BackupStatus {
  lastBackupAt!: Date | null;
  counts!: BackupCurrentCountsEntity;
}

export class BackupRestoreEntity implements BackupRestoreSummary {
  pages!: number;
  contentTypes!: number;
  contentEntries!: number;
  navbarItems!: number;
  restoredAt!: Date;
}
