import {
  BaseEntity,
  UserRole,
  UserStatus,
  SubscriptionTier,
  PlatformName,
  ContentStatus,
  CampaignStatus,
  CampaignMemberStatus,
  ContentPublicationStatus,
  UserPlanStatus,
  BrandAssetType,
} from '../common';

// User entities
export interface User extends BaseEntity {
  email: string;
  username: string;
  role: UserRole;
  status?: UserStatus;
}

export interface Plan extends BaseEntity {
  name: string;
  targetUserType: UserRole | 'both';
  tier: SubscriptionTier;
  price: number; // Monthly price in cents
  aiGenerationLimit: number;
  assetLimits: {
    images: number;
    videos: number;
  };
  features: string[];
  isActive: boolean;
}

export interface UserPlan extends BaseEntity {
  user: User;
  plan: Plan;
  status: UserPlanStatus;
  startedAt: Date;
  expiresAt?: Date;
  aiGenerationsUsed: number;
  aiGenerationsLimit: number;
  assetUsage: {
    images: number;
    videos: number;
  };
  assetLimits: {
    images: number;
    videos: number;
  };
  lastResetAt: Date;
  autoRenew: boolean;
  paymentMethodId?: string;
}

// Content entities
export interface Content extends BaseEntity {
  title: string;
  description: string;
  platforms: PlatformName[];
  mediaAssets: MediaAsset[];
  tags: string[];
  status: ContentStatus;
  scheduledAt?: Date;
  publishedAt?: Date;
  createdBy: User;
  campaign?: Campaign;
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
  title: string;
  description: string;
  budget: number;
  status: CampaignStatus;
  createdBy: User;
  brandAssets: BrandAsset[];
  members: CampaignMember[];
}

export interface CampaignMember extends BaseEntity {
  campaign: Campaign;
  user: User;
  status: CampaignMemberStatus;
  joinedAt?: Date;
}

// Brand entities
export interface Brand extends BaseEntity {
  name: string;
  description: string;
  logoUrl?: string;
  colorPalette: string[];
  createdBy: User;
  assets: BrandAsset[];
}

export interface BrandAsset extends BaseEntity {
  name: string;
  type: BrandAssetType;
  url: string;
  brand: Brand;
}

// Platform and integration entities
export interface Platform extends BaseEntity {
  name: PlatformName;
  requiredFields: string[];
  optionalFields: string[];
  mediaRequirements: MediaRequirement;
}

export interface MediaRequirement {
  maxSize?: number;
  allowedFormats?: string[];
  minResolution?: string;
  maxResolution?: string;
}

export interface SocialMediaAccount extends BaseEntity {
  user: User;
  platform: Platform;
  accountId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
  tokenExpiresAt?: Date;
  isActive: boolean;
  lastVerifiedAt: Date;
}

// Publication and tracking entities
export interface ContentPublication extends BaseEntity {
  content: Content;
  platform: Platform;
  externalId?: string;
  status: ContentPublicationStatus;
  errorMessage?: string;
  publishedAt?: Date;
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
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  category: 'ai_limits' | 'system' | 'billing' | 'features';
  description: string;
  isActive: boolean;
}

export interface MediaAsset extends BaseEntity {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  aiGenerated: boolean;
  aiPrompt?: string;
  createdBy: User;
}
