import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import {
  ACCESS_TOKEN_COOKIE,
  AUTH_MESSAGES,
} from '../constants/auth.constants.js';
import type { JwtPayload } from '../interface/auth.interface.js';

export type AuthenticatedRequest = Omit<Request, 'cookies'> & {
  cookies?: Record<string, string | undefined>;
  user: JwtPayload;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.cookies?.[ACCESS_TOKEN_COOKIE];

    if (!token) {
      throw new UnauthorizedException(AUTH_MESSAGES.UNAUTHORIZED);
    }

    try {
      request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException(AUTH_MESSAGES.UNAUTHORIZED);
    }

    return true;
  }
}
