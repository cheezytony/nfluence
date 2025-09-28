import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { AIService } from './ai.service';
import { AIProcessor } from './ai.processor';
import { AIController } from './ai.controller';
import { UserPlanModule } from '../user-plan/user-plan.module';
import { AppConfigModule } from '../../config/app-config.module';
import { AIProviderFactory } from './providers/ai-provider.factory';
import { OpenAIProvider } from './providers/openai.provider';
import { GoogleGeminiProvider } from './providers/google-gemini.provider';
import { GrokProvider } from './providers/grok.provider';
import { AnthropicProvider } from './providers/anthropic.provider';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'ai-generation',
    }),
    UserPlanModule,
    AppConfigModule,
  ],
  controllers: [AIController],
  providers: [
    AIService,
    AIProcessor,
    AIProviderFactory,
    OpenAIProvider,
    GoogleGeminiProvider,
    GrokProvider,
    AnthropicProvider,
  ],
  exports: [AIService],
})
export class AIModule {}
