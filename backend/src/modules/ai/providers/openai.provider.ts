import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import type { AIProvider } from './ai-provider.interface';
import type { AIProviderConfig } from './ai-provider.interface';
import { AIGenerationResult, GenerateAIDto } from '../dto/generate-ai.dto';

@Injectable()
export class OpenAIProvider implements AIProvider {
  readonly name = 'openai';
  private client: OpenAI;

  constructor(config: AIProviderConfig) {
    this.client = new OpenAI({
      apiKey: config.apiKey || process.env.OPENAI_API_KEY || '',
      baseURL: config.baseUrl,
    });
  }

  async generateText(dto: GenerateAIDto): Promise<AIGenerationResult> {
    const completion = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant for creating engaging social media content.',
        },
        {
          role: 'user',
          content: dto.prompt,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content || '';
    if (!content) {
      throw new Error('No content generated');
    }

    return {
      type: dto.type,
      content,
      usage: {
        tokens: completion.usage?.total_tokens || 0,
        cost: this.calculateCost('text', completion.usage?.total_tokens || 0),
      },
    };
  }

  async generateImage(dto: GenerateAIDto): Promise<AIGenerationResult> {
    const image = await this.client.images.generate({
      model: 'dall-e-3',
      prompt: dto.prompt,
      size: '1024x1024',
      quality: 'standard',
      n: 1,
    });

    const imageUrl = (image.data && image.data[0]?.url) || '';
    if (!imageUrl) {
      throw new Error('No image generated');
    }

    return {
      type: dto.type,
      content: imageUrl,
      usage: {
        cost: this.calculateCost('image', 1),
      },
    };
  }

  generateVideo(): Promise<AIGenerationResult> {
    throw new Error('Video generation is not supported by OpenAI provider');
  }

  private calculateCost(type: string, units: number): number {
    const rates = {
      text: 0.002 / 1000, // $0.002 per 1K tokens
      image: 0.04, // $0.040 per image
    };

    return units * (rates[type as keyof typeof rates] || 0);
  }
}
