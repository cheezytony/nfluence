import { BaseEntity, UserType, UserStatus, SubscriptionTier, PlatformType, ContentStatus, CampaignStatus, ApprovalStatus } from '../common';

// User entities
export interface User extends BaseEntity {
  email: string;
  firstName: string;
  lastName: string;
  userType: UserType;
  status: UserStatus;
  avatar?: string;
  bio?: string;
  website?: string;
  socialMediaHandles?: Record<PlatformType, string>;
}

export interface Plan extends BaseEntity {
  name: string;
  tier: SubscriptionTier;
  price: number;
  currency: string;
  features: string[];
  limits: {
    images: number;
    videos: number;
    aiGenerations: number;
  };
  isActive: boolean;
}

export interface UserPlan extends BaseEntity {
  userId: string;
  planId: string;
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  usage: {
    images: number;
    videos: number;
    aiGenerations: number;
  };
}

// Content entities
export interface Content extends BaseEntity {
  userId: string;
  title: string;
  description?: string;
  platforms: PlatformType[];
  status: ContentStatus;
  scheduledAt?: Date;
  publishedAt?: Date;
  campaignId?: string;
  tags?: string[];
  metadata: Record<PlatformType, ContentMetadata>;
}

export interface ContentMetadata {
  title?: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
  videoFile?: string;
  customFields?: Record<string, any>;
}

// Campaign entities
export interface Campaign extends BaseEntity {
  smeId: string;
  title: string;
  description: string;
  requirements: string;
  budget?: number;
  deadline?: Date;
  status: CampaignStatus;
  brandId?: string;
}

export interface CampaignMember extends BaseEntity {
  campaignId: string;
  nfluencerId: string;
  joinedAt: Date;
  status: 'active' | 'inactive';
}

// Brand entities
export interface Brand extends BaseEntity {
  ownerId: string;
  name: string;
  description?: string;
  logo?: string;
  colorScheme?: string;
  isPublic: boolean;
}

export interface BrandAsset extends BaseEntity {
  brandId: string;
  name: string;
  type: 'image' | 'video' | 'document' | 'other';
  url: string;
  metadata?: Record<string, any>;
}

// Platform and integration entities
export interface Platform extends BaseEntity {
  name: PlatformType;
  displayName: string;
  baseUrl: string;
  requiredFields: string[];
  maxFileSize: number;
  supportedFormats: string[];
  isActive: boolean;
}

export interface SocialMediaAccount extends BaseEntity {
  userId: string;
  platform: PlatformType;
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  isConnected: boolean;
}

// Publication and tracking entities
export interface ContentPublication extends BaseEntity {
  contentId: string;
  platform: PlatformType;
  accountId: string;
  externalPostId?: string;
  status: 'pending' | 'published' | 'failed';
  publishedAt?: Date;
  errorMessage?: string;
  metrics?: PublicationMetrics;
}

export interface PublicationMetrics {
  likes?: number;
  shares?: number;
  comments?: number;
  views?: number;
  engagement?: number;
}

// Configuration and system entities
export interface Configuration extends BaseEntity {
  key: string;
  value: any;
  type: 'string' | 'number' | 'boolean' | 'object';
  category: string;
  isPublic: boolean;
}

export interface AIGeneration extends BaseEntity {
  userId: string;
  type: 'text' | 'image' | 'video';
  prompt: string;
  result?: any;
  tokensUsed?: number;
  cost?: number;
  campaignId?: string;
}

export interface MediaAsset extends BaseEntity {
  userId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  metadata?: Record<string, any>;
  brandId?: string;
}