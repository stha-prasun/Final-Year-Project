import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private readonly resend: Resend;
  private readonly fromEmail: string;
  private readonly dashboardUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(
      this.configService.getOrThrow<string>('RESEND_API_KEY'),
    );
    this.fromEmail =
      this.configService.get<string>('RESEND_FROM_EMAIL') ??
      'onboarding@resend.dev';
    this.dashboardUrl = (
      this.configService.get<string>('DASHBOARD_URL') ?? 'http://localhost:3000'
    ).replace(/\/$/, '');
  }

  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    const resetUrl = `${this.dashboardUrl}/reset-password?token=${token}`;

    const { error } = await this.resend.emails.send({
      from: this.fromEmail,
      to,
      subject: 'Reset your password',
      html: `<p>We received a request to reset your password.</p><p><a href="${resetUrl}">Click here to reset your password</a></p><p>This link expires in 1 hour. If you did not request a reset, you can ignore this email.</p>`,
    });

    if (error) {
      throw new Error(error.message);
    }
  }
}
