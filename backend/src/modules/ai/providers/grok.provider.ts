import { Injectable } from '@nestjs/common';
import type { AIProvider } from './ai-provider.interface';
import type { AIProviderConfig } from './ai-provider.interface';
import { AIGenerationResult } from '../dto/generate-ai.dto';

@Injectable()
export class GrokProvider implements AIProvider {
  readonly name = 'grok';
  private apiKey: string;
  private baseUrl: string;

  constructor(config: AIProviderConfig) {
    this.apiKey = config.apiKey || process.env.GROK_API_KEY || '';
    this.baseUrl = config.baseUrl || 'https://api.x.ai/v1';
  }

  generateText(): Promise<AIGenerationResult> {
    // Note: This is a placeholder implementation
    // Grok API integration would go here
    // For now, we'll throw an error indicating it's not implemented
    throw new Error('Grok provider integration is not yet implemented');
  }

  generateImage(): Promise<AIGenerationResult> {
    throw new Error('Image generation is not supported by Grok provider');
  }

  generateVideo(): Promise<AIGenerationResult> {
    throw new Error('Video generation is not supported by Grok provider');
  }
}
