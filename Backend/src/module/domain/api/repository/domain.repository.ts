import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type {
  DomainRecord,
  DomainRepositoryContract,
} from '../interface/domain.interface.js';

@Injectable()
export class DomainRepository implements DomainRepositoryContract {
  constructor(private readonly prisma: PrismaService) {}

  async findByOwnerId(ownerId: string): Promise<DomainRecord | null> {
    return this.prisma.domain.findUnique({ where: { ownerId } });
  }

  async findByHostname(hostname: string): Promise<DomainRecord | null> {
    return this.prisma.domain.findUnique({ where: { hostname } });
  }

  async upsertForOwner(
    ownerId: string,
    hostname: string,
  ): Promise<DomainRecord> {
    return this.prisma.domain.upsert({
      where: { ownerId },
      create: { ownerId, hostname },
      update: { hostname },
    });
  }

  async deleteByOwnerId(ownerId: string): Promise<void> {
    await this.prisma.domain.deleteMany({ where: { ownerId } });
  }
}
