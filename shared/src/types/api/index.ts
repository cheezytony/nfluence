import { UserType, SubscriptionTier, PlatformType, ContentStatus, CampaignStatus, ApprovalStatus, PaginatedResponse, ApiResponse } from '../common';
import { User, Plan, Content, Campaign, Brand, SocialMediaAccount } from '../entities';

// Authentication API types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  userType: UserType;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// User API types
export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  bio?: string;
  website?: string;
  avatar?: string;
}

export interface UsersResponse extends PaginatedResponse<User> {}

// Content API types
export interface CreateContentRequest {
  title: string;
  description?: string;
  platforms: PlatformType[];
  tags?: string[];
  scheduledAt?: string;
  campaignId?: string;
}

export interface UpdateContentRequest {
  title?: string;
  description?: string;
  platforms?: PlatformType[];
  tags?: string[];
  scheduledAt?: string;
  campaignId?: string;
}

export interface ContentFilters {
  status?: ContentStatus;
  platforms?: PlatformType[];
  campaignId?: string;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
}

export interface ContentsResponse extends PaginatedResponse<Content> {}

// Campaign API types
export interface CreateCampaignRequest {
  title: string;
  description: string;
  requirements: string;
  budget?: number;
  deadline?: string;
  brandId?: string;
}

export interface UpdateCampaignRequest {
  title?: string;
  description?: string;
  requirements?: string;
  budget?: number;
  deadline?: string;
  status?: CampaignStatus;
  brandId?: string;
}

export interface InviteNfluencerRequest {
  nfluencerId: string;
  message?: string;
}

export interface CampaignsResponse extends PaginatedResponse<Campaign> {}

// Brand API types
export interface CreateBrandRequest {
  name: string;
  description?: string;
  logo?: string;
  colorScheme?: string;
  isPublic?: boolean;
}

export interface UpdateBrandRequest {
  name?: string;
  description?: string;
  logo?: string;
  colorScheme?: string;
  isPublic?: boolean;
}

export interface BrandsResponse extends PaginatedResponse<Brand> {}

// AI Generation API types
export interface GenerateTextRequest {
  prompt: string;
  contentId?: string;
  platform?: PlatformType;
  maxLength?: number;
}

export interface GenerateImageRequest {
  prompt: string;
  style?: string;
  size?: string;
  contentId?: string;
}

export interface GenerateVideoRequest {
  prompt: string;
  duration?: number;
  style?: string;
  contentId?: string;
}

export interface AIGenerationResponse {
  id: string;
  result: any;
  tokensUsed: number;
  cost: number;
}

// Social Media API types
export interface ConnectPlatformRequest {
  platform: PlatformType;
  authorizationCode: string;
}

export interface PublishContentRequest {
  contentId: string;
  platforms?: PlatformType[];
  scheduledAt?: string;
}

export interface PublicationStatus {
  platform: PlatformType;
  status: 'pending' | 'published' | 'failed';
  postId?: string;
  error?: string;
  publishedAt?: string;
}

export interface PublishResponse {
  publications: PublicationStatus[];
}

// Subscription API types
export interface SubscribeRequest {
  planId: string;
  paymentMethodId: string;
}

export interface SubscriptionResponse {
  subscriptionId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

// File upload API types
export interface UploadResponse {
  assetId: string;
  url: string;
  thumbnailUrl?: string;
  filename: string;
  size: number;
  mimeType: string;
}

// Notification API types
export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface NotificationsResponse extends PaginatedResponse<Notification> {}

// Search and discovery API types
export interface SearchNfluencersRequest {
  query?: string;
  platforms?: PlatformType[];
  minFollowers?: number;
  maxFollowers?: number;
  location?: string;
  categories?: string[];
}

export interface NfluencerProfile {
  id: string;
  name: string;
  avatar?: string;
  bio?: string;
  platforms: Record<PlatformType, PlatformStats>;
  categories: string[];
  location?: string;
  isAvailable: boolean;
}

export interface PlatformStats {
  followers: number;
  engagement: number;
  posts: number;
  connected: boolean;
}

export interface SearchNfluencersResponse extends PaginatedResponse<NfluencerProfile> {}