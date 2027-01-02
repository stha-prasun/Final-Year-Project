import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { Prisma } from '../../../../generated/prisma/client.js';
import {
  DOMAIN_MESSAGES,
  DOMAIN_REPOSITORY,
} from './constants/domain.constants.js';
import type { SetDomainDto } from './dto/set-domain.dto.js';
import type { DomainEntity } from './interface/domain.interface.js';
import { DomainFactory } from './factory/domain.factory.js';
import type { DomainRepositoryContract } from './interface/domain.interface.js';

@Injectable()
export class DomainService {
  constructor(
    @Inject(DOMAIN_REPOSITORY)
    private readonly domainRepository: DomainRepositoryContract,
  ) {}

  async get(ownerId: string): Promise<DomainEntity | null> {
    const domain = await this.domainRepository.findByOwnerId(ownerId);
    return domain ? DomainFactory.toEntity(domain) : null;
  }

  async connect(ownerId: string, dto: SetDomainDto): Promise<DomainEntity> {
    const hostname = DomainFactory.normalizeHostname(dto.hostname);
    DomainFactory.assertValidHostname(hostname);

    const existing = await this.domainRepository.findByHostname(hostname);
    if (existing && existing.ownerId !== ownerId) {
      throw new ConflictException(DOMAIN_MESSAGES.CONFLICT);
    }

    try {
      const saved = await this.domainRepository.upsertForOwner(
        ownerId,
        hostname,
      );
      return DomainFactory.toEntity(saved);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(DOMAIN_MESSAGES.CONFLICT);
      }
      throw error;
    }
  }

  async disconnect(ownerId: string): Promise<void> {
    await this.domainRepository.deleteByOwnerId(ownerId);
  }
}
