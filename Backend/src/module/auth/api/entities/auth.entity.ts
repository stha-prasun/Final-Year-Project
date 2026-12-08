import type { Role } from '../../../../../generated/prisma/client.js';

export class AuthUserEntity {
  id!: string;
  email!: string;
  name!: string;
  role!: Role;
}
