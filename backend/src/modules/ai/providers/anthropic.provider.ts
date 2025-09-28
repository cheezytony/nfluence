import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider } from './ai-provider.interface';
import type { AIProviderConfig } from './ai-provider.interface';
import { AIGenerationResult, GenerateAIDto } from '../dto/generate-ai.dto';

@Injectable()
export class AnthropicProvider implements AIProvider {
  readonly name = 'anthropic';
  private client: Anthropic;

  constructor(config: AIProviderConfig) {
    this.client = new Anthropic({
      apiKey: config.apiKey || process.env.ANTHROPIC_API_KEY || '',
      baseURL: config.baseUrl,
    });
  }

  async generateText(dto: GenerateAIDto): Promise<AIGenerationResult> {
    const message = await this.client.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 1000,
      temperature: 0.7,
      system: 'You are a helpful assistant for creating engaging social media content.',
      messages: [
        {
          role: 'user',
          content: dto.prompt,
        },
      ],
    });

    const content = message.content[0]?.type === 'text' ? message.content[0].text : '';
    if (!content) {
      throw new Error('No content generated');
    }

    const totalTokens = (message.usage?.input_tokens || 0) + (message.usage?.output_tokens || 0);

    return {
      type: dto.type,
      content,
      usage: {
        tokens: totalTokens,
        cost: this.calculateCost('text', totalTokens),
      },
    };
  }

  generateImage(): Promise<AIGenerationResult> {
    throw new Error('Image generation is not supported by Anthropic provider');
  }

  generateVideo(): Promise<AIGenerationResult> {
    throw new Error('Video generation is not supported by Anthropic provider');
  }

  private calculateCost(type: string, units: number): number {
    const rates = {
      text: 0.003 / 1000, // $0.003 per 1K tokens (rough estimate for Claude)
    };

    return units * (rates[type as keyof typeof rates] || 0);
  }
}
