import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialEntities1758900926022 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "username" character varying(30) NOT NULL,
        "role" character varying NOT NULL CHECK ("role" IN ('nfluencer', 'sme')),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_96aac72f1574b8872991bd1a183" PRIMARY KEY ("id")
      )
    `);

    // Create plans table
    await queryRunner.query(`
      CREATE TABLE "plans" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "targetUserType" character varying NOT NULL CHECK ("targetUserType" IN ('nfluencer', 'sme', 'both')),
        "tier" character varying NOT NULL CHECK ("tier" IN ('free', 'premium', 'enterprise')),
        "price" integer NOT NULL DEFAULT 0,
        "aiGenerationLimit" integer NOT NULL DEFAULT 0,
        "assetLimits" jsonb NOT NULL DEFAULT '[]',
        "features" jsonb NOT NULL DEFAULT '[]',
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8f4" PRIMARY KEY ("id")
      )
    `);

    // Create user_plans table
    await queryRunner.query(`
      CREATE TABLE "user_plans" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "planId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'trial' CHECK ("status" IN ('active', 'expired', 'cancelled', 'trial')),
        "startedAt" TIMESTAMP NOT NULL,
        "expiresAt" TIMESTAMP,
        "aiGenerationsUsed" integer NOT NULL DEFAULT 0,
        "aiGenerationsLimit" integer NOT NULL DEFAULT 0,
        "assetUsage" jsonb NOT NULL DEFAULT '{"images": 0, "videos": 0}',
        "assetLimits" jsonb NOT NULL DEFAULT '{"images": 0, "videos": 0}',
        "lastResetAt" TIMESTAMP NOT NULL,
        "autoRenew" boolean NOT NULL DEFAULT false,
        "paymentMethodId" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_17c204060ce94e74e9bbbf1a76d" PRIMARY KEY ("id")
      )
    `);

    // Create configurations table
    await queryRunner.query(`
      CREATE TABLE "configurations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "key" character varying NOT NULL,
        "value" text NOT NULL,
        "type" character varying NOT NULL CHECK ("type" IN ('string', 'number', 'boolean', 'json')),
        "category" character varying NOT NULL CHECK ("category" IN ('ai_limits', 'system', 'billing', 'features')),
        "description" text NOT NULL,
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_1668d7bd0b4e6df06e8e8b8b7e9" PRIMARY KEY ("id")
      )
    `);

    // Create platforms table
    await queryRunner.query(`
      CREATE TABLE "platforms" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL CHECK ("name" IN ('youtube', 'instagram', 'tiktok', 'facebook', 'twitter')),
        "requiredFields" jsonb NOT NULL DEFAULT '[]',
        "optionalFields" jsonb NOT NULL DEFAULT '[]',
        "mediaRequirements" jsonb,
        CONSTRAINT "PK_300f6c4eab2b5c91a0b8d1b8c1e" PRIMARY KEY ("id")
      )
    `);

    // Create brands table
    await queryRunner.query(`
      CREATE TABLE "brands" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "description" text,
        "logoUrl" character varying,
        "colorPalette" jsonb NOT NULL DEFAULT '[]',
        "createdById" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_b4c2c87e3d0b4f7b8c0b4b4b4b4" PRIMARY KEY ("id")
      )
    `);

    // Create campaigns table
    await queryRunner.query(`
      CREATE TABLE "campaigns" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "description" text,
        "budget" numeric(10,2) NOT NULL DEFAULT 0,
        "status" character varying NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft', 'active', 'completed', 'cancelled')),
        "createdById" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8f5" PRIMARY KEY ("id")
      )
    `);

    // Create campaign_members table
    await queryRunner.query(`
      CREATE TABLE "campaign_members" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "campaignId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'invited' CHECK ("status" IN ('invited', 'accepted', 'declined')),
        "joinedAt" TIMESTAMP,
        CONSTRAINT "PK_4c88e956195bba85977da21b8f6" PRIMARY KEY ("id")
      )
    `);

    // Create media_assets table
    await queryRunner.query(`
      CREATE TABLE "media_assets" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "filename" character varying NOT NULL,
        "originalName" character varying NOT NULL,
        "mimeType" character varying NOT NULL,
        "size" bigint NOT NULL,
        "url" character varying NOT NULL,
        "thumbnailUrl" character varying,
        "aiGenerated" boolean NOT NULL DEFAULT false,
        "aiPrompt" text,
        "createdById" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8f7" PRIMARY KEY ("id")
      )
    `);

    // Create contents table
    await queryRunner.query(`
      CREATE TABLE "contents" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying NOT NULL,
        "description" text,
        "tags" jsonb NOT NULL DEFAULT '[]',
        "status" character varying NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft', 'scheduled', 'published', 'failed')),
        "scheduledAt" TIMESTAMP,
        "publishedAt" TIMESTAMP,
        "createdById" uuid NOT NULL,
        "campaignId" uuid,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8f8" PRIMARY KEY ("id")
      )
    `);

    // Create brand_assets table
    await queryRunner.query(`
      CREATE TABLE "brand_assets" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "type" character varying NOT NULL CHECK ("type" IN ('logo', 'template', 'font', 'color', 'image')),
        "url" character varying NOT NULL,
        "brandId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8f9" PRIMARY KEY ("id")
      )
    `);

    // Create social_media_accounts table
    await queryRunner.query(`
      CREATE TABLE "social_media_accounts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "platformId" uuid NOT NULL,
        "accountId" character varying NOT NULL,
        "accountName" character varying NOT NULL,
        "accessToken" text NOT NULL,
        "refreshToken" text,
        "tokenExpiresAt" TIMESTAMP,
        "isActive" boolean NOT NULL DEFAULT true,
        "lastVerifiedAt" TIMESTAMP NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_4c88e956195bba85977da21b8fa" PRIMARY KEY ("id")
      )
    `);

    // Create content_publications table
    await queryRunner.query(`
      CREATE TABLE "content_publications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "contentId" uuid NOT NULL,
        "platformId" uuid NOT NULL,
        "externalId" character varying,
        "status" character varying NOT NULL DEFAULT 'pending' CHECK ("status" IN ('pending', 'published', 'failed')),
        "errorMessage" text,
        "publishedAt" TIMESTAMP,
        CONSTRAINT "PK_4c88e956195bba85977da21b8fb" PRIMARY KEY ("id")
      )
    `);

    // Create junction tables for many-to-many relationships
    await queryRunner.query(`
      CREATE TABLE "content_media_assets" (
        "contentId" uuid NOT NULL,
        "mediaAssetId" uuid NOT NULL,
        CONSTRAINT "PK_content_media_assets" PRIMARY KEY ("contentId", "mediaAssetId")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "campaign_brand_assets" (
        "campaignId" uuid NOT NULL,
        "brandAssetId" uuid NOT NULL,
        CONSTRAINT "PK_campaign_brand_assets" PRIMARY KEY ("campaignId", "brandAssetId")
      )
    `);

    // Create indexes
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_email" ON "users" ("email")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_username" ON "users" ("username")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_platforms_name" ON "platforms" ("name")`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_configurations_key" ON "configurations" ("key")`,
    );

    // Create foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "user_plans" ADD CONSTRAINT "FK_user_plans_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "user_plans" ADD CONSTRAINT "FK_user_plans_plan" FOREIGN KEY ("planId") REFERENCES "plans"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "brands" ADD CONSTRAINT "FK_brands_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "campaigns" ADD CONSTRAINT "FK_campaigns_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "campaign_members" ADD CONSTRAINT "FK_campaign_members_campaign" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "campaign_members" ADD CONSTRAINT "FK_campaign_members_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "media_assets" ADD CONSTRAINT "FK_media_assets_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "contents" ADD CONSTRAINT "FK_contents_createdBy" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "contents" ADD CONSTRAINT "FK_contents_campaign" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE SET NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "brand_assets" ADD CONSTRAINT "FK_brand_assets_brand" FOREIGN KEY ("brandId") REFERENCES "brands"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "social_media_accounts" ADD CONSTRAINT "FK_social_media_accounts_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "social_media_accounts" ADD CONSTRAINT "FK_social_media_accounts_platform" FOREIGN KEY ("platformId") REFERENCES "platforms"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "content_publications" ADD CONSTRAINT "FK_content_publications_content" FOREIGN KEY ("contentId") REFERENCES "contents"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "content_publications" ADD CONSTRAINT "FK_content_publications_platform" FOREIGN KEY ("platformId") REFERENCES "platforms"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "content_media_assets" ADD CONSTRAINT "FK_content_media_assets_content" FOREIGN KEY ("contentId") REFERENCES "contents"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "content_media_assets" ADD CONSTRAINT "FK_content_media_assets_mediaAsset" FOREIGN KEY ("mediaAssetId") REFERENCES "media_assets"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "campaign_brand_assets" ADD CONSTRAINT "FK_campaign_brand_assets_campaign" FOREIGN KEY ("campaignId") REFERENCES "campaigns"("id") ON DELETE CASCADE
    `);
    await queryRunner.query(`
      ALTER TABLE "campaign_brand_assets" ADD CONSTRAINT "FK_campaign_brand_assets_brandAsset" FOREIGN KEY ("brandAssetId") REFERENCES "brand_assets"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop junction tables first
    await queryRunner.query(`DROP TABLE "campaign_brand_assets"`);
    await queryRunner.query(`DROP TABLE "content_media_assets"`);

    // Drop main tables
    await queryRunner.query(`DROP TABLE "content_publications"`);
    await queryRunner.query(`DROP TABLE "social_media_accounts"`);
    await queryRunner.query(`DROP TABLE "brand_assets"`);
    await queryRunner.query(`DROP TABLE "contents"`);
    await queryRunner.query(`DROP TABLE "media_assets"`);
    await queryRunner.query(`DROP TABLE "campaign_members"`);
    await queryRunner.query(`DROP TABLE "campaigns"`);
    await queryRunner.query(`DROP TABLE "brands"`);
    await queryRunner.query(`DROP TABLE "platforms"`);
    await queryRunner.query(`DROP TABLE "configurations"`);
    await queryRunner.query(`DROP TABLE "user_plans"`);
    await queryRunner.query(`DROP TABLE "plans"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
