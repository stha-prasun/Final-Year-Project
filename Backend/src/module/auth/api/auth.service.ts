import { createHash, randomBytes } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { Prisma } from '../../../../generated/prisma/client.js';
import { AUTH_MESSAGES, AUTH_REPOSITORY } from './constants/auth.constants.js';
import { AuthFactory } from './factory/auth.factory.js';
import type { AuthRepositoryContract } from './interface/auth.interface.js';
import { MailService } from './mail/mail.service.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: AuthRepositoryContract,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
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

  async register(name: string, email: string, password: string) {
    const existing = await this.authRepository.findByEmail(email);

    if (existing) {
      throw new ConflictException(AUTH_MESSAGES.EMAIL_TAKEN);
    }

    const passwordHash = await hash(password, 12);

    try {
      const user = await this.authRepository.create({
        name,
        email,
        password: passwordHash,
      });

      return AuthFactory.toUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(AUTH_MESSAGES.EMAIL_TAKEN);
      }

      throw error;
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.authRepository.findByEmail(email);

    if (!user) {
      return;
    }

    const token = randomBytes(32).toString('hex');
    const ttlMinutes = Number(
      this.configService.get<string>('RESET_TOKEN_TTL_MINUTES') ?? 60,
    );
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await this.authRepository.setResetToken(
      user.id,
      this.hashToken(token),
      expiresAt,
    );
    await this.mailService.sendPasswordResetEmail(user.email, token);
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const user = await this.authRepository.findByResetTokenHash(
      this.hashToken(token),
    );

    if (!user) {
      throw new BadRequestException(AUTH_MESSAGES.INVALID_RESET_TOKEN);
    }

    const passwordHash = await hash(password, 12);
    await this.authRepository.updatePassword(user.id, passwordHash);
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
