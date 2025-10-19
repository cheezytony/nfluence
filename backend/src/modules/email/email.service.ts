import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../../config/app-config.service';

@Injectable()
export class EmailService {
  constructor(private readonly configService: AppConfigService) {}

  /**
   * Send verification email
   */
  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const subject = 'Verify your email';
    const html = `
      <h1>Welcome!</h1>
      <p>Please verify your email by clicking the link below:</p>
      <a href="${this.configService.frontendUrl}/verify?token=${token}">Verify Email</a>
    `;
    await this.sendEmail(email, subject, html);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const subject = 'Reset your password';
    const html = `
      <h1>Password Reset</h1>
      <p>Click the link below to reset your password:</p>
      <a href="${this.configService.frontendUrl}/reset-password?token=${token}">Reset Password</a>
    `;
    await this.sendEmail(email, subject, html);
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    const subject = 'Welcome to Nfluence!';
    const html = `
      <h1>Welcome ${name}!</h1>
      <p>Thank you for joining Nfluence. Start creating amazing content!</p>
    `;
    await this.sendEmail(email, subject, html);
  }

  /**
   * Send notification email
   */
  async sendNotificationEmail(email: string, subject: string, message: string): Promise<void> {
    const html = `<p>${message}</p>`;
    await this.sendEmail(email, subject, html);
  }

  /**
   * Placeholder: Send email via Mailgun
   */
  private async sendEmail(to: string, subject: string, html: string): Promise<void> {
    // TODO: Integrate with Mailgun API
    console.log(`Sending email to ${to}: ${subject}`);
    // Mock successful send
    return Promise.resolve();
  }
}
