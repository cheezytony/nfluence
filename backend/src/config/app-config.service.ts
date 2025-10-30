import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService) {}

  // Application
  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development');
  }

  get port(): number {
    return this.configService.get<number>('PORT', 3000);
  }

  get frontendUrl(): string {
    return this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  // Database
  get database(): {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
    ssl: boolean | object;
    synchronize: boolean;
    logging: boolean;
  } {
    return {
      host: this.configService.get<string>('DB_HOST', 'localhost'),
      port: this.configService.get<number>('DB_PORT', 5432),
      username: this.configService.get<string>('DB_USERNAME', 'postgres'),
      password: this.configService.get<string>('DB_PASSWORD', 'password'),
      database: this.configService.get<string>('DB_DATABASE', 'nfluence'),
      ssl: this.isProduction ? { rejectUnauthorized: false } : false,
      synchronize: !this.isProduction,
      logging: this.isDevelopment,
    };
  }

  // Redis
  get redis(): {
    host: string;
    port: number;
    password?: string;
    db: number;
  } {
    return {
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
      db: this.configService.get<number>('REDIS_DB', 0),
    };
  }

  // JWT
  get jwt(): {
    secret: string;
    expiresIn: string;
  } {
    return {
      secret: this.getRequired('JWT_SECRET'),
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '24h'),
    };
  }

  // External Services
  get ai(): {
    defaultProvider: string;
    providers: {
      openai: {
        apiKey: string;
        baseUrl?: string;
      };
      googleGemini: {
        apiKey: string;
        baseUrl?: string;
      };
      grok: {
        apiKey: string;
        baseUrl?: string;
      };
      anthropic: {
        apiKey: string;
        baseUrl?: string;
      };
    };
  } {
    return {
      defaultProvider: this.configService.get<string>('AI_DEFAULT_PROVIDER', 'openai'),
      providers: {
        openai: {
          apiKey: this.getRequired('OPENAI_API_KEY'),
          baseUrl: this.configService.get<string>('OPENAI_BASE_URL'),
        },
        googleGemini: {
          apiKey: this.configService.get<string>('GOOGLE_GEMINI_API_KEY', ''),
          baseUrl: this.configService.get<string>('GOOGLE_GEMINI_BASE_URL'),
        },
        grok: {
          apiKey: this.configService.get<string>('GROK_API_KEY', ''),
          baseUrl: this.configService.get<string>('GROK_BASE_URL'),
        },
        anthropic: {
          apiKey: this.configService.get<string>('ANTHROPIC_API_KEY', ''),
          baseUrl: this.configService.get<string>('ANTHROPIC_BASE_URL'),
        },
      },
    };
  }

  get openai(): {
    apiKey: string;
  } {
    return {
      apiKey: this.getRequired('OPENAI_API_KEY'),
    };
  }

  get mailgun(): {
    apiKey: string;
    domain: string;
  } {
    return {
      apiKey: this.getRequired('MAILGUN_API_KEY'),
      domain: this.getRequired('MAILGUN_DOMAIN'),
    };
  }

  get paystack(): {
    secretKey: string;
    publicKey: string;
    callbackUrl: string;
  } {
    return {
      secretKey: this.getRequired('PAYSTACK_SECRET_KEY'),
      publicKey: this.getRequired('PAYSTACK_PUBLIC_KEY'),
      callbackUrl: this.configService.get<string>(
        'PAYSTACK_CALLBACK_URL',
        'http://localhost:3000/payment/callback',
      ),
    };
  }

  // File Upload
  get upload(): {
    maxFileSize: number;
    uploadDir: string;
  } {
    return {
      maxFileSize: this.configService.get<number>('MAX_FILE_SIZE', 10485760), // 10MB
      uploadDir: this.configService.get<string>('UPLOAD_DIR', 'uploads'),
    };
  }

  // Helper method for required environment variables
  private getRequired(key: string): string {
    const value = this.configService.get<string>(key);
    if (!value) {
      throw new Error(`Required environment variable ${key} is not set`);
    }
    return value;
  }
}
