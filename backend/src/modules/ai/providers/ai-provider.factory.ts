import { Injectable } from '@nestjs/common';
import { AIProvider, AIProviderConfig } from './ai-provider.interface';
import { OpenAIProvider } from './openai.provider';
import { GoogleGeminiProvider } from './google-gemini.provider';
import { GrokProvider } from './grok.provider';
import { AnthropicProvider } from './anthropic.provider';

export type ProviderType = 'openai' | 'google-gemini' | 'grok' | 'anthropic';

@Injectable()
export class AIProviderFactory {
  createProvider(type: ProviderType, config: AIProviderConfig = {}): AIProvider {
    switch (type) {
      case 'openai':
        return new OpenAIProvider(config);
      case 'google-gemini':
        return new GoogleGeminiProvider(config);
      case 'grok':
        return new GrokProvider(config);
      case 'anthropic':
        return new AnthropicProvider(config);
      default:
        throw new Error(`Unsupported AI provider: ${type as string}`);
    }
  }

  getAvailableProviders(): ProviderType[] {
    return ['openai', 'google-gemini', 'grok', 'anthropic'];
  }
}
