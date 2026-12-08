import type { User } from '../../../../../generated/prisma/client.js';
import type { AuthUserEntity } from '../entities/auth.entity.js';
import type { JwtPayload } from '../interface/auth.interface.js';

export class AuthFactory {
  static toUser(user: User): AuthUserEntity {
    return {
      id: user.id,
      email: user.email,
      name: user.name ?? 'Admin',
      role: user.role,
    };
  }

  static toPayload(user: User): JwtPayload {
    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
