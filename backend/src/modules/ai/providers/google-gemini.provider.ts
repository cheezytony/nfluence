import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIProvider } from './ai-provider.interface';
import type { AIProviderConfig } from './ai-provider.interface';
import { AIGenerationResult, GenerateAIDto } from '../dto/generate-ai.dto';

@Injectable()
export class GoogleGeminiProvider implements AIProvider {
  readonly name = 'google-gemini';
  private client: GoogleGenerativeAI;

  constructor(config: AIProviderConfig) {
    this.client = new GoogleGenerativeAI(config.apiKey || process.env.GOOGLE_GEMINI_API_KEY || '');
  }

  async generateText(dto: GenerateAIDto): Promise<AIGenerationResult> {
    const model = this.client.getGenerativeModel({ model: 'gemini-pro' });

    const result = await model.generateContent(dto.prompt);
    const response = result.response;
    const content = response.text();

    if (!content) {
      throw new Error('No content generated');
    }

    return {
      type: dto.type,
      content,
      usage: {
        tokens: this.estimateTokens(content),
        cost: this.calculateCost('text', this.estimateTokens(content)),
      },
    };
  }

  generateImage(): Promise<AIGenerationResult> {
    throw new Error(
      'Image generation is not directly supported by Google Gemini. Use OpenAI or another provider for images.',
    );
  }

  generateVideo(): Promise<AIGenerationResult> {
    throw new Error('Video generation is not supported by Google Gemini provider');
  }

  private estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token
    return Math.ceil(text.length / 4);
  }

  private calculateCost(type: string, units: number): number {
    const rates = {
      text: 0.00025 / 1000, // $0.00025 per 1K characters (rough estimate)
    };

    return units * (rates[type as keyof typeof rates] || 0);
  }
}
