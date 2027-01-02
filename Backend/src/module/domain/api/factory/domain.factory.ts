import { BadRequestException } from '@nestjs/common';
import {
  DOMAIN_MAX_LENGTH,
  DOMAIN_MESSAGES,
} from '../constants/domain.constants.js';
import type {
  DomainEntity,
  DomainRecord,
} from '../interface/domain.interface.js';

export class DomainFactory {
  static normalizeHostname(input: string): string {
    return input
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/[/?#].*$/, '')
      .replace(/:\d+$/, '')
      .replace(/\.$/, '');
  }

  static assertValidHostname(hostname: string): void {
    if (hostname.length === 0 || hostname.length > DOMAIN_MAX_LENGTH) {
      throw new BadRequestException(DOMAIN_MESSAGES.INVALID_HOSTNAME);
    }
  }

  static toEntity(record: DomainRecord): DomainEntity {
    return {
      hostname: record.hostname,
      url: `http://${record.hostname}`,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
