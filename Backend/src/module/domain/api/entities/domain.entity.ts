import type { DomainEntity as DomainEntityContract } from '../interface/domain.interface.js';

export class DomainEntity implements DomainEntityContract {
  hostname!: string;
  url!: string;
  createdAt!: Date;
  updatedAt!: Date;
}
