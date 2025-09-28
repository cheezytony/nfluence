import type { GenerateAIDto, AIGenerationResult } from '../dto/generate-ai.dto';

export interface AIProvider {
  readonly name: string;

  generateText(dto: GenerateAIDto): Promise<AIGenerationResult>;
  generateImage(dto: GenerateAIDto): Promise<AIGenerationResult>;
  generateVideo(dto: GenerateAIDto): Promise<AIGenerationResult>;
}

export interface AIProviderConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
  [key: string]: any;
}
