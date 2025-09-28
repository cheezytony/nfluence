import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';

export enum AIGenerationType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
}

export class GenerateAIDto {
  @IsEnum(AIGenerationType)
  type: AIGenerationType;

  @IsString()
  prompt: string;

  @IsOptional()
  @IsString()
  provider?: string;

  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}

export class AIGenerationResult {
  type: AIGenerationType;
  content: string;
  usage: {
    tokens?: number;
    cost: number;
  };
}
