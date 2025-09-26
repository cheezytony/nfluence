// Common types shared across the application
export type UserRole = 'nfluencer' | 'sme';

export type UserStatus = 'active' | 'inactive' | 'suspended';

export type SubscriptionTier = 'free' | 'premium' | 'enterprise';

export type ContentStatus = 'draft' | 'scheduled' | 'published' | 'failed';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';

export type CampaignMemberStatus = 'invited' | 'accepted' | 'declined';

export type ContentPublicationStatus = 'pending' | 'published' | 'failed';

export type UserPlanStatus = 'active' | 'expired' | 'cancelled' | 'trial';

export type PlatformName = 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter';

export type BrandAssetType = 'logo' | 'template' | 'font' | 'color' | 'image';

export type AssetType = 'image' | 'video' | 'icon' | 'vector';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

// Pagination types
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// API Response wrapper
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Common entity fields
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SoftDeleteEntity extends BaseEntity {
  deletedAt?: Date;
}
