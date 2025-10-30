import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { AppConfigModule } from '../../config/app-config.module';
import { UserPlanModule } from '../user-plan/user-plan.module';
import { AIController } from './ai.controller';
import { AIProcessor } from './ai.processor';
import { AIService } from './ai.service';
import { AIProviderFactory } from './providers/ai-provider.factory';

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
    // OpenAIProvider,
    // GoogleGeminiProvider,
    // GrokProvider,
    // AnthropicProvider,
  ],
  exports: [AIService],
})
export class AIModule {}
