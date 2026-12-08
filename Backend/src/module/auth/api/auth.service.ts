import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { AUTH_MESSAGES, AUTH_REPOSITORY } from './constants/auth.constants.js';
import { AuthFactory } from './factory/auth.factory.js';
import type { AuthRepositoryContract } from './interface/auth.interface.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepositoryContract,
    private readonly jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.authRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
    }

    const passwordMatches = await compare(password, user.password);

    if (!passwordMatches) {
      throw new UnauthorizedException(AUTH_MESSAGES.INVALID_CREDENTIALS);
    }

    const accessToken = await this.jwtService.signAsync(
      AuthFactory.toPayload(user),
    );

    return {
      accessToken,
      user: AuthFactory.toUser(user),
    };
  }
}
