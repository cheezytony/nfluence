import { Controller, Post, Body, Param, Get } from '@nestjs/common';
import { AIService } from './ai.service';
import { GenerateAIDto } from './dto/generate-ai.dto';

@Controller('ai')
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('generate')
  async generateContent(@Body() generateDto: GenerateAIDto) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.aiService.generateContent(generateDto, userId);
  }

  @Get('job/:jobId')
  async getJobStatus(@Param('jobId') jobId: string) {
    return this.aiService.getJobStatus(jobId);
  }

  @Get('stats/:userId')
  async getUserStats(@Param('userId') userId: string) {
    return this.aiService.getUserGenerationStats(userId);
  }
}
