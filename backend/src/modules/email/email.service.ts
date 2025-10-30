import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { AppConfigService } from '../../config/app-config.service';

@Injectable()
export class EmailService {
  private axiosInstance: AxiosInstance;
  private domain: string;

  constructor(private readonly configService: AppConfigService) {
    this.domain = this.configService.mailgun.domain;
    // axios instance configured for Mailgun API with basic auth
    this.axiosInstance = axios.create({
      baseURL: `https://api.mailgun.net/v3/${this.domain}`,
      auth: {
        username: 'api',
        password: this.configService.mailgun.apiKey,
      },
      headers: {
        // default header; when sending form-encoded body we'll set content-type explicitly
      },
    });
  }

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
   * Send email via Mailgun
   */
  private async sendEmail(to: string, subject: string, html: string): Promise<void> {
    const params = new URLSearchParams();
    params.append('from', `Nfluence <noreply@${this.domain}>`);
    params.append('to', to);
    params.append('subject', subject);
    params.append('html', html);

    try {
      await this.axiosInstance.post('/messages', params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
    } catch (error) {
      console.error('Failed to send email via Mailgun HTTP API:', error);
      throw error;
    }
  }
}
