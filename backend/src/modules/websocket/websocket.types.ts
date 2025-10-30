// WebSocket event types and interfaces
export interface WebSocketEventData {
  timestamp: string;
}

export interface AIGenerationStartedData extends WebSocketEventData {
  generationId: string;
  prompt: string;
}

export interface AIGenerationProgressData extends WebSocketEventData {
  generationId: string;
  progress: number;
  message?: string;
}

export interface AIGenerationCompletedData extends WebSocketEventData {
  generationId: string;
  result: Record<string, unknown>;
}

export interface AIGenerationFailedData extends WebSocketEventData {
  generationId: string;
  error: string;
}

export interface ContentPublishingStartedData extends WebSocketEventData {
  contentId: string;
  platforms: string[];
}

export interface ContentPublishingProgressData extends WebSocketEventData {
  contentId: string;
  platform: string;
  status: string;
}

export interface ContentPublishingResult {
  platform: string;
  success: boolean;
  url?: string;
  error?: string;
}

export interface ContentPublishingCompletedData extends WebSocketEventData {
  contentId: string;
  results: ContentPublishingResult[];
}

export interface ContentPublishingFailedData extends WebSocketEventData {
  contentId: string;
  error: string;
}

export interface CampaignInvitationData extends WebSocketEventData {
  campaignId: string;
  campaignTitle: string;
}

export interface CampaignContentApprovedData extends WebSocketEventData {
  campaignId: string;
  contentId: string;
}

export interface SubscriptionLimitWarningData extends WebSocketEventData {
  limitType: string;
  currentUsage: number;
  limit: number;
}

export interface SubscriptionLimitExceededData extends WebSocketEventData {
  limitType: string;
}

export interface NotificationData extends WebSocketEventData {
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}

export interface RoomJoinData {
  room: string;
}

export interface RoomResponse {
  success: boolean;
  message?: string;
  room?: string;
}

export interface JWTPayload {
  sub: string;
  iat?: number;
  exp?: number;
}
