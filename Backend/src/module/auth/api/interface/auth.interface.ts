import type { Role, User } from '../../../../../generated/prisma/client.js';

export interface AuthRepositoryContract {
  findByEmail(email: string): Promise<User | null>;
  create(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<User>;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}
