import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { WebSocketGateway } from './websocket.gateway';
import type {
  AIGenerationCompletedData,
  AIGenerationFailedData,
  AIGenerationProgressData,
  AIGenerationStartedData,
  CampaignContentApprovedData,
  CampaignInvitationData,
  ContentPublishingCompletedData,
  ContentPublishingFailedData,
  ContentPublishingProgressData,
  ContentPublishingResult,
  ContentPublishingStartedData,
  NotificationData,
  SubscriptionLimitExceededData,
  SubscriptionLimitWarningData,
} from './websocket.types';

@Injectable()
export class WebSocketService {
  constructor(
    @Inject(forwardRef(() => WebSocketGateway))
    private readonly websocketGateway: WebSocketGateway,
  ) {}

  // AI Generation Events
  emitAIGenerationStarted(userId: string, generationId: string, prompt: string): void {
    const data: AIGenerationStartedData = {
      generationId,
      prompt,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'ai_generation_started', data);
  }

  emitAIGenerationProgress(
    userId: string,
    generationId: string,
    progress: number,
    message?: string,
  ): void {
    const data: AIGenerationProgressData = {
      generationId,
      progress,
      message,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'ai_generation_progress', data);
  }

  emitAIGenerationCompleted(
    userId: string,
    generationId: string,
    result: Record<string, unknown>,
  ): void {
    const data: AIGenerationCompletedData = {
      generationId,
      result,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'ai_generation_completed', data);
  }

  emitAIGenerationFailed(userId: string, generationId: string, error: string): void {
    const data: AIGenerationFailedData = {
      generationId,
      error,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'ai_generation_failed', data);
  }

  // Content Publishing Events
  emitContentPublishingStarted(userId: string, contentId: string, platforms: string[]): void {
    const data: ContentPublishingStartedData = {
      contentId,
      platforms,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'content_publishing_started', data);
  }

  emitContentPublishingProgress(
    userId: string,
    contentId: string,
    platform: string,
    status: string,
  ): void {
    const data: ContentPublishingProgressData = {
      contentId,
      platform,
      status,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'content_publishing_progress', data);
  }

  emitContentPublishingCompleted(
    userId: string,
    contentId: string,
    results: ContentPublishingResult[],
  ): void {
    const data: ContentPublishingCompletedData = {
      contentId,
      results,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'content_publishing_completed', data);
  }

  emitContentPublishingFailed(userId: string, contentId: string, error: string): void {
    const data: ContentPublishingFailedData = {
      contentId,
      error,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'content_publishing_failed', data);
  }

  // Campaign Events
  emitCampaignInvitationSent(userId: string, campaignId: string, campaignTitle: string): void {
    const data: CampaignInvitationData = {
      campaignId,
      campaignTitle,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'campaign_invitation_received', data);
  }

  emitCampaignContentApproved(userId: string, campaignId: string, contentId: string): void {
    const data: CampaignContentApprovedData = {
      campaignId,
      contentId,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'campaign_content_approved', data);
  }

  // Subscription Events
  emitSubscriptionLimitWarning(
    userId: string,
    limitType: string,
    currentUsage: number,
    limit: number,
  ): void {
    const data: SubscriptionLimitWarningData = {
      limitType,
      currentUsage,
      limit,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'subscription_limit_warning', data);
  }

  emitSubscriptionLimitExceeded(userId: string, limitType: string): void {
    const data: SubscriptionLimitExceededData = {
      limitType,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'subscription_limit_exceeded', data);
  }

  // Notification Events
  emitNotification(
    userId: string,
    type: string,
    title: string,
    message: string,
    data?: Record<string, unknown>,
  ): void {
    const notificationData: NotificationData = {
      type,
      title,
      message,
      data,
      timestamp: new Date().toISOString(),
    };
    this.websocketGateway.emitToUser(userId, 'notification', notificationData);
  }

  // Room-based events for campaigns
  emitToCampaignRoom(campaignId: string, event: string, data: Record<string, unknown>): void {
    this.websocketGateway.emitToRoom(`campaign_${campaignId}`, event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  // Generic user event
  emitToUser(userId: string, event: string, data: Record<string, unknown>): void {
    this.websocketGateway.emitToUser(userId, event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
  }

  // Get connection stats
  getConnectedClientsCount(): number {
    return this.websocketGateway.getConnectedClientsCount();
  }

  getConnectedUsers(): string[] {
    return this.websocketGateway.getConnectedUsers();
  }
}
