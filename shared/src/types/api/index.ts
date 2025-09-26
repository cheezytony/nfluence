import {
  UserRole,
  PlatformName,
  ContentStatus,
  CampaignStatus,
  PaginatedResponse,
} from '../common';
import { User, Content, Campaign, Brand } from '../entities';

// Authentication API types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

// User API types
export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  bio?: string;
  website?: string;
  avatar?: string;
}

export interface UsersResponse extends PaginatedResponse<User> {} // eslint-disable-line @typescript-eslint/no-empty-object-type

// Content API types
export interface CreateContentRequest {
  title: string;
  description?: string;
  platforms: PlatformName[];
  tags?: string[];
  scheduledAt?: string;
  campaignId?: string;
}

export interface UpdateContentRequest {
  title?: string;
  description?: string;
  platforms?: PlatformName[];
  tags?: string[];
  scheduledAt?: string;
  campaignId?: string;
}

export interface ContentFilters {
  status?: ContentStatus;
  platforms?: PlatformName[];
  campaignId?: string;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
}

export interface ContentsResponse extends PaginatedResponse<Content> {} // eslint-disable-line @typescript-eslint/no-empty-object-type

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

export interface CampaignsResponse extends PaginatedResponse<Campaign> {} // eslint-disable-line @typescript-eslint/no-empty-object-type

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

export interface BrandsResponse extends PaginatedResponse<Brand> {} // eslint-disable-line @typescript-eslint/no-empty-object-type

// AI Generation API types
export interface GenerateTextRequest {
  prompt: string;
  contentId?: string;
  platform?: PlatformName;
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
  platform: PlatformName;
  authorizationCode: string;
}

export interface PublishContentRequest {
  contentId: string;
  platforms?: PlatformName[];
  scheduledAt?: string;
}

export interface PublicationStatus {
  platform: PlatformName;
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

export interface NotificationsResponse extends PaginatedResponse<Notification> {} // eslint-disable-line @typescript-eslint/no-empty-object-type

// Search and discovery API types
export interface SearchNfluencersRequest {
  query?: string;
  platforms?: PlatformName[];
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
  platforms: Record<PlatformName, PlatformStats>;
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

export interface SearchNfluencersResponse extends PaginatedResponse<NfluencerProfile> {} // eslint-disable-line @typescript-eslint/no-empty-object-type
