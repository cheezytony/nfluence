import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue, Job } from 'bull';
import { GenerateAIDto, AIGenerationType, AIGenerationResult } from './dto/generate-ai.dto';
import { UserPlanService } from '../user-plan/user-plan.service';
import { AIProviderFactory, ProviderType } from './providers/ai-provider.factory';
import { AppConfigService } from '../../config/app-config.service';
import { AIProvider } from './providers/ai-provider.interface';

@Injectable()
export class AIService {
  private providers: Map<ProviderType, AIProvider> = new Map();

  constructor(
    @InjectQueue('ai-generation') private aiGenerationQueue: Queue,
    private readonly userPlanService: UserPlanService,
    private readonly configService: AppConfigService,
    private readonly providerFactory: AIProviderFactory,
  ) {
    this.initializeProviders();
  }

  private initializeProviders(): void {
    const aiConfig = this.configService.ai;

    // Initialize all configured providers
    for (const providerName of this.providerFactory.getAvailableProviders()) {
      try {
        const providerConfig = aiConfig.providers[providerName as keyof typeof aiConfig.providers];
        if (providerConfig?.apiKey) {
          const provider = this.providerFactory.createProvider(providerName, providerConfig);
          this.providers.set(providerName, provider);
        }
      } catch (error) {
        // Skip providers that can't be initialized
        console.warn(`Failed to initialize AI provider ${providerName}:`, error);
      }
    }
  }

  private getProvider(providerType?: ProviderType): AIProvider {
    const type = providerType || (this.configService.ai.defaultProvider as ProviderType);
    const provider = this.providers.get(type);

    if (!provider) {
      throw new BadRequestException(`AI provider '${type}' is not available or not configured`);
    }

    return provider;
  }

  async generateContent(generateDto: GenerateAIDto, userId: string): Promise<string> {
    // Check user's AI generation limits
    const canGenerate = await this.userPlanService.canUseAIGeneration(userId);
    if (!canGenerate) {
      throw new ForbiddenException('AI generation limit exceeded for your current plan');
    }

    // Add job to queue for async processing
    const job = await this.aiGenerationQueue.add('generate', {
      generateDto,
      userId,
    });

    return job.id as string;
  }

  async processGeneration(jobData: {
    generateDto: GenerateAIDto;
    userId: string;
  }): Promise<AIGenerationResult> {
    const { generateDto, userId } = jobData;

    try {
      let result: AIGenerationResult;
      const provider = this.getProvider(generateDto.provider as ProviderType);

      switch (generateDto.type) {
        case AIGenerationType.TEXT:
          result = await provider.generateText(generateDto);
          break;
        case AIGenerationType.IMAGE:
          result = await provider.generateImage(generateDto);
          break;
        case AIGenerationType.VIDEO:
          result = await provider.generateVideo(generateDto);
          break;
        default:
          throw new BadRequestException(
            `Unsupported generation type: ${generateDto.type as string}`,
          );
      }

      // Update user's AI generation usage
      await this.userPlanService.incrementAIGenerationUsage(userId);

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new BadRequestException(`AI generation failed: ${errorMessage}`);
    }
  }

  private calculateCost(type: string, units: number): number {
    const rates = {
      text: 0.002 / 1000, // $0.002 per 1K tokens (OpenAI default)
      image: 0.04, // $0.040 per image (DALL-E default)
    };

    return units * (rates[type as keyof typeof rates] || 0);
  }

  async processAIGenerationJob(job: Job): Promise<AIGenerationResult> {
    return this.processGeneration(job.data as { generateDto: GenerateAIDto; userId: string });
  }

  async getJobStatus(jobId: string): Promise<{
    id: string;
    state: string;
    progress: number;
    result?: unknown;
    failedReason?: string;
  }> {
    const job = await this.aiGenerationQueue.getJob(jobId);
    if (!job) {
      throw new BadRequestException('Job not found');
    }

    const state = await job.getState();
    const progress = job.progress() as unknown as number;

    return {
      id: job.id as string,
      state,
      progress,
      result: job.returnvalue as unknown,
      failedReason: job.failedReason,
    };
  }

  async getUserGenerationStats(userId: string): Promise<{
    used: number;
    limit: number;
    remaining: number;
  }> {
    const userPlan = await this.userPlanService.getActiveUserPlan(userId);
    return {
      used: userPlan.aiGenerationsUsed,
      limit: userPlan.aiGenerationsLimit,
      remaining: Math.max(0, userPlan.aiGenerationsLimit - userPlan.aiGenerationsUsed),
    };
  }
}
