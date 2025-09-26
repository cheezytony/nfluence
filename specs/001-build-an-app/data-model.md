# Data Model: Influencer Content Management Platform

## Core Entities

### User
**Purpose**: Represents both Nfluencers and SMEs with role-based access
```typescript
interface User {
  id: string;
  email: string;
  username: string;
  role: 'nfluencer' | 'sme';
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- One-to-many with Content
- One-to-many with Brand
- One-to-many with UserPlan
- Many-to-many with Campaign (through CampaignMember)

**Validation Rules**:
- Email must be unique and valid format
- Username must be unique, 3-30 characters
- Role determines available features

### Plan
**Purpose**: Defines available subscription plans for both Nfluencers and SMEs
```typescript
interface Plan {
  id: string;
  name: string;
  targetUserType: 'nfluencer' | 'sme' | 'both';
  tier: 'free' | 'premium' | 'enterprise';
  price: number; // Monthly price in cents
  aiGenerationLimit: number; // Daily AI generation limit
  assetLimits: {
    images: number;
    videos: number;
  }; // Asset type limits per plan
  features: string[]; // JSON array of feature flags
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- One-to-many with UserPlan

**Validation Rules**:
- Name must be unique per targetUserType
- Price must be non-negative
- AI generation limit must be positive for paid plans

### UserPlan
**Purpose**: Junction table linking users to their current subscription plan with expiry and usage details
```typescript
interface UserPlan {
  id: string;
  user: User;
  plan: Plan;
  status: 'active' | 'expired' | 'cancelled' | 'trial';
  startedAt: Date;
  expiresAt?: Date;
  aiGenerationsUsed: number; // Current period AI generation usage
  aiGenerationsLimit: number; // Current AI limit (may differ from plan default)
  assetUsage: {
    images: number;
    videos: number;
  }; // Current period asset usage
  assetLimits: {
    images: number;
    videos: number;
  }; // Current asset limits (may differ from plan default)
  lastResetAt: Date; // When usage counters were last reset
  autoRenew: boolean;
  paymentMethodId?: string; // External payment processor ID
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- Many-to-one with User
- Many-to-one with Plan

**Validation Rules**:
- Only one active UserPlan per user at a time
- expiresAt required for non-trial plans
- aiGenerationsUsed cannot exceed aiGenerationsLimit
- Usage counters reset daily

### Configuration
**Purpose**: Redis-backed runtime configuration settings for system-wide values
```typescript
interface Configuration {
  id: string;
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  category: 'ai_limits' | 'system' | 'billing' | 'features';
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- None (global configuration)

**Validation Rules**:
- Key must be unique
- Value must match the specified type
- Category helps organize related settings

### Content
**Purpose**: Represents a piece of content that can be published to multiple platforms
```typescript
interface Content {
  id: string;
  title: string;
  description: string;
  platforms: Platform[];
  mediaAssets: MediaAsset[];
  tags: string[];
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduledAt?: Date;
  publishedAt?: Date;
  createdBy: User;
  campaign?: Campaign;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- Many-to-one with User (creator)
- Many-to-one with Campaign (optional)
- One-to-many with MediaAsset
- One-to-many with ContentPublication

**Validation Rules**:
- At least one platform must be selected
- Title required for all platforms
- Platform-specific field validation

### Platform
**Purpose**: Defines social media platforms and their requirements
```typescript
interface Platform {
  id: string;
  name: 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'twitter';
  requiredFields: string[];
  optionalFields: string[];
  mediaRequirements: MediaRequirement;
}
```

**Relationships**:
- One-to-many with ContentPublication

### SocialMediaAccount
**Purpose**: Stores authenticated connections to social media platforms per user
```typescript
interface SocialMediaAccount {
  id: string;
  user: User;
  platform: Platform;
  accountId: string; // Platform-specific account identifier
  accountName: string; // Display name/handle
  accessToken: string; // Encrypted OAuth access token
  refreshToken?: string; // Encrypted OAuth refresh token (if applicable)
  tokenExpiresAt?: Date;
  isActive: boolean;
  lastVerifiedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- Many-to-one with User
- Many-to-one with Platform
- One-to-many with ContentPublication

**Validation Rules**:
- Access tokens must be encrypted at rest
- Tokens must be validated before use
- Account must be re-verified periodically

### MediaAsset
**Purpose**: Stores information about uploaded media files
```typescript
interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  aiGenerated: boolean;
  aiPrompt?: string;
  createdBy: User;
  createdAt: Date;
}
```

**Relationships**:
- Many-to-one with User
- Many-to-many with Content

### Campaign
**Purpose**: Represents SME-created campaigns that Nfluencers can join
```typescript
interface Campaign {
  id: string;
  title: string;
  description: string;
  budget: number;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  createdBy: User; // SME
  brandAssets: BrandAsset[];
  members: CampaignMember[];
  createdAt: Date;
  updatedAt: Date;
}
```

**Relationships**:
- Many-to-one with User (SME creator)
- One-to-many with CampaignMember
- One-to-many with Content (campaign content)
- Many-to-many with BrandAsset

### CampaignMember
**Purpose**: Junction table for campaign participants
```typescript
interface CampaignMember {
  id: string;
  campaign: Campaign;
  user: User; // Nfluencer
  status: 'invited' | 'accepted' | 'declined';
  joinedAt?: Date;
}
```

### Brand
**Purpose**: Organizes reusable brand assets for users
```typescript
interface Brand {
  id: string;
  name: string;
  description: string;
  logoUrl?: string;
  colorPalette: string[];
  createdBy: User;
  assets: BrandAsset[];
  createdAt: Date;
}
```

**Relationships**:
- Many-to-one with User
- One-to-many with BrandAsset

### BrandAsset
**Purpose**: Reusable brand assets (logos, templates, etc.)
```typescript
interface BrandAsset {
  id: string;
  name: string;
  type: 'logo' | 'template' | 'font' | 'color' | 'image';
  url: string;
  brand: Brand;
  createdAt: Date;
}
```

### ContentPublication
**Purpose**: Tracks publication status per platform
```typescript
interface ContentPublication {
  id: string;
  content: Content;
  platform: Platform;
  externalId?: string; // Platform's post ID
  status: 'pending' | 'published' | 'failed';
  errorMessage?: string;
  publishedAt?: Date;
}
```

## State Transitions

### Content Status Flow
```
draft → scheduled → published
   ↓       ↓
 failed   failed
```

### Campaign Status Flow
```
draft → active → completed
   ↓       ↓
cancelled cancelled
```

## Validation Rules

### Cross-Entity Validation
- Campaign content can only be created by campaign members
- SME brand assets are read-only for Nfluencers in campaigns
- AI generation limits are enforced per user per day
- Content publication requires appropriate platform permissions

### Business Rules
- Subscription limits are defined per plan and enforced through UserPlan
- AI generation limits reset daily based on UserPlan.lastResetAt
- Users can only have one active subscription at a time
- Plan upgrades/downgrades take effect at the next billing cycle
- Trial plans have time-limited access with full features
- Campaign content is published to both SME and Nfluencer accounts
- Only SMEs can create campaigns and invite Nfluencers
- Brand assets are accessible based on user's current active plan