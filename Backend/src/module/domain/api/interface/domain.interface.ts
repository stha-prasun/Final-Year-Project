import type { Domain } from '../../../../../generated/prisma/client.js';

export type DomainRecord = Domain;

export interface DomainEntity {
  hostname: string;
  url: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainRepositoryContract {
  findByOwnerId: (ownerId: string) => Promise<DomainRecord | null>;
  findByHostname: (hostname: string) => Promise<DomainRecord | null>;
  upsertForOwner: (ownerId: string, hostname: string) => Promise<DomainRecord>;
  deleteByOwnerId: (ownerId: string) => Promise<void>;
}
