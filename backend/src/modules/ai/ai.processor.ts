import { Process, Processor, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Injectable, Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { AIService } from './ai.service';
import { GenerateAIDto } from './dto/generate-ai.dto';

@Injectable()
@Processor('ai-generation')
export class AIProcessor {
  private readonly logger = new Logger(AIProcessor.name);

  constructor(private readonly aiService: AIService) {}

  @Process('generate')
  async handleGeneration(job: Job<{ generateDto: GenerateAIDto; userId: string }>): Promise<any> {
    this.logger.log(`Processing AI generation job ${job.id}`);

    try {
      const result = await this.aiService.processGeneration(job.data);
      this.logger.log(`AI generation job ${job.id} completed successfully`);
      return result;
    } catch (error) {
      this.logger.error(`AI generation job ${job.id} failed:`, error);
      throw error;
    }
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} has been completed`);
  }

  @OnQueueFailed()
  onFailed(job: Job, err: Error) {
    this.logger.error(`Job ${job.id} has failed with error: ${err.message}`);
  }
}
