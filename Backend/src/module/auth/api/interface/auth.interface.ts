import type { Role, User } from '../../../../../generated/prisma/client.js';

export interface AuthRepositoryContract {
  findByEmail(email: string): Promise<User | null>;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}
