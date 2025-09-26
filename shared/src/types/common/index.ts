// Common types shared across the application
export type UserType = 'nfluencer' | 'sme';

export type UserStatus = 'active' | 'inactive' | 'suspended';

export type SubscriptionTier = 'free' | 'premium' | 'enterprise';

export type ContentStatus = 'draft' | 'published' | 'scheduled' | 'failed';

export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type PlatformType = 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter';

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