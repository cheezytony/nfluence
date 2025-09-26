# Quickstart Test Scenarios

## Overview
This document contains the primary test scenarios derived from user stories and acceptance criteria. These scenarios validate the core functionality of the influencer content management platform.

## Test Environment Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis (for caching)
- Valid social media API credentials for testing

### Test Data Setup
```sql
-- Create test plans
INSERT INTO plans (name, target_user_type, tier, price, ai_generation_limit, features, is_active)
VALUES
  ('Free Nfluencer', 'nfluencer', 'free', 0, 10, '["basic_content", "single_platform"]', true),
  ('Premium Nfluencer', 'nfluencer', 'premium', 2900, 100, '["all_platforms", "ai_generation", "analytics"]', true),
  ('Free SME', 'sme', 'free', 0, 25, '["campaign_basic", "brand_assets"]', true),
  ('Premium SME', 'sme', 'premium', 9900, 500, '["campaign_advanced", "influencer_matching", "analytics"]', true);

-- Create test users
INSERT INTO users (email, username, role)
VALUES
  ('nfluencer@test.com', 'test_nfluencer', 'nfluencer'),
  ('sme@test.com', 'test_sme', 'sme');

-- Create test user plans
INSERT INTO user_plans (user_id, plan_id, status, started_at, ai_generations_used, ai_generations_limit, last_reset_at, auto_renew)
VALUES
  ((SELECT id FROM users WHERE email = 'nfluencer@test.com'), (SELECT id FROM plans WHERE name = 'Free Nfluencer'), 'active', NOW(), 0, 10, NOW(), false),
  ((SELECT id FROM users WHERE email = 'sme@test.com'), (SELECT id FROM plans WHERE name = 'Premium SME'), 'active', NOW(), 0, 500, NOW(), true);

-- Create test brand
INSERT INTO brands (name, description, created_by)
VALUES ('Test Brand', 'A test brand for validation', (SELECT id FROM users WHERE email = 'sme@test.com'));
```

## Primary Test Scenarios

### Scenario 1: Content Creation with Dynamic Platform Selection
**Given** an influencer is logged into the creative hub
**When** they start creating new content and select YouTube and Instagram as target platforms
**Then** the form displays fields required by both platforms

**Test Steps:**
1. POST /auth/login with nfluencer credentials
2. GET /content to verify empty content list
3. POST /content with platforms: ["youtube", "instagram"]
4. Verify response contains required fields for both platforms
5. Assert form fields include: title, description, tags, thumbnail (YouTube), video file (both)

**Expected Result:** HTTP 201 with content object containing platform-specific field requirements

### Scenario 2: AI-Assisted Content Generation
**Given** an influencer has created content for multiple platforms
**When** they click "Generate" next to the description field and provide a prompt
**Then** the AI assistant generates platform-appropriate descriptions

**Test Steps:**
1. Create content with YouTube and Instagram platforms
2. POST /ai/generate with type: "text", prompt: "Generate engaging description for fitness content"
3. Verify AI response contains platform-specific descriptions
4. Update content with generated descriptions
5. Verify content is saved with AI-generated text

**Expected Result:** Content updated with AI-generated descriptions, usage counter incremented

### Scenario 3: Content Scheduling and Publishing
**Given** an influencer has completed their content creation
**When** they choose to publish to Instagram only and set a schedule for tomorrow
**Then** the content is queued for publication at the specified time

**Test Steps:**
1. Create complete content with media assets
2. POST /content/{id}/publish with platforms: ["instagram"], scheduledAt: "2025-09-27T10:00:00Z"
3. Verify publication records created with status "scheduled"
4. Check that content status is "scheduled"
5. Verify scheduled job is created in queue

**Expected Result:** Content scheduled for publication, publication records in "pending" status

### Scenario 4: Dynamic Form Updates
**Given** an influencer is editing existing content
**When** they add TikTok as a new target platform
**Then** the form updates to include TikTok-specific fields

**Test Steps:**
1. Create content with YouTube platform
2. PUT /content/{id} to add "tiktok" to platforms array
3. Verify response includes TikTok-required fields
4. Check that existing YouTube fields are preserved
5. Assert form validation includes TikTok requirements

**Expected Result:** Content updated with additional platform, form fields dynamically adjusted

### Scenario 5: Subscription Limits Enforcement
**Given** a free-tier user has reached their daily AI generation limit
**When** they attempt to generate another asset
**Then** they receive a notification about their limit and upgrade options

**Test Steps:**
1. Set user's ai_generations_used to ai_generation_limit
2. POST /ai/generate with valid prompt
3. Verify HTTP 429 (Too Many Requests) response
4. Check error message mentions limit exceeded
5. Verify upgrade suggestions in response

**Expected Result:** Request rejected with appropriate error message and upgrade guidance

## Campaign Collaboration Scenarios

### Scenario 6: SME Campaign Creation
**Given** an SME user is logged in
**When** they create a new campaign with brand assets
**Then** the campaign is created with proper permissions

**Test Steps:**
1. POST /auth/login with SME credentials
2. POST /campaigns with title, description, and budget
3. Verify campaign created with status "draft"
4. Check that only SME can access campaign management

**Expected Result:** Campaign created with SME as owner, proper access controls

### Scenario 7: Nfluencer Campaign Invitation
**Given** an SME has created a campaign
**When** they invite a specific Nfluencer
**Then** the Nfluencer receives the invitation

**Test Steps:**
1. Create campaign as SME
2. POST /campaigns/{id}/invite with Nfluencer user ID
3. Verify CampaignMember record created with status "invited"
4. Check notification sent to Nfluencer

**Expected Result:** Invitation sent, campaign member record created

### Scenario 8: Campaign Content Approval Workflow
**Given** an Nfluencer has created content for a campaign
**When** the SME reviews and approves the content
**Then** the content can be published to both accounts

**Test Steps:**
1. Nfluencer creates content linked to campaign
2. SME reviews content (GET /content/{id})
3. SME approves content (simulated via API)
4. POST /content/{id}/publish
5. Verify content published to both SME and Nfluencer accounts

**Expected Result:** Content published to multiple social media accounts

## Subscription Management Scenarios

### Scenario 9: Plan Selection and Subscription
**Given** a user wants to upgrade their plan
**When** they select a premium plan and complete payment
**Then** their subscription is activated with new limits

**Test Steps:**
1. GET /plans?userType=nfluencer to retrieve available plans
2. POST /user/plan with selected plan ID and payment method
3. Verify UserPlan record created with status "active"
4. Check that user's AI generation limits are updated
5. Verify plan features are accessible

**Expected Result:** User subscription upgraded, new limits applied immediately

### Scenario 10: AI Generation Limit Enforcement
**Given** a user has reached their daily AI generation limit
**When** they attempt to generate another asset
**Then** they receive a limit exceeded error with upgrade prompt

**Test Steps:**
1. Set user's ai_generations_used to ai_generations_limit
2. POST /ai/generate with valid prompt
3. Verify HTTP 429 response with limit exceeded message
4. Check that error includes upgrade options
5. Verify usage counter not incremented

**Expected Result:** Request rejected with clear upgrade messaging

### Scenario 11: Subscription Cancellation
**Given** a user wants to cancel their subscription
**When** they request cancellation
**Then** their plan remains active until expiry with no auto-renewal

**Test Steps:**
1. DELETE /user/plan to cancel subscription
2. Verify UserPlan status remains "active"
3. Check auto_renew set to false
4. Verify access to features continues until expiry
5. Confirm cancellation confirmation sent

**Expected Result:** Subscription cancelled but access maintained until expiry

## Edge Case Scenarios

### Scenario 9: Platform API Failure Handling
**Given** content is scheduled for publication
**When** a social media platform API is unavailable
**Then** the system retries and marks failed publications

**Test Steps:**
1. Schedule content for publication
2. Simulate platform API failure (mock service unavailable)
3. Verify retry mechanism attempts publication
4. Check publication status changes to "failed"
5. Verify error message logged and user notified

**Expected Result:** Graceful failure handling with user notification

### Scenario 10: File Upload and Storage
**Given** a user is creating content
**When** they upload media files
**Then** files are stored securely with proper validation

**Test Steps:**
1. POST /upload with image file
2. Verify file type and size validation
3. Check secure URL generated
4. Verify thumbnail created for videos/images
5. Test file access permissions

**Expected Result:** Files uploaded securely with proper metadata

## Performance Test Scenarios

### Scenario 11: Concurrent Content Creation
**Setup:** Multiple users creating content simultaneously
**Test:** Verify system handles concurrent operations without data corruption
**Expected:** All operations complete successfully, no race conditions

### Scenario 12: Large File Upload
**Setup:** Upload large video files (500MB+)
**Test:** Verify upload progress, resumability, and storage efficiency
**Expected:** Files uploaded successfully with progress tracking

## Security Test Scenarios

### Scenario 13: Authentication Bypass Attempts
**Test:** Attempt API calls without valid tokens
**Expected:** All requests rejected with 401 Unauthorized

### Scenario 14: Input Validation
**Test:** Submit malformed data to all endpoints
**Expected:** Proper validation errors returned, no system compromise

## Monitoring and Observability

### Scenario 15: Error Logging and Tracking
**Test:** Trigger various error conditions
**Expected:** All errors logged with correlation IDs, proper error responses

### Scenario 16: Performance Monitoring
**Test:** Monitor API response times under load
**Expected:** 95th percentile under 200ms, proper metrics collected

## Cleanup
After running tests, clean up test data:
```sql
DELETE FROM content_publications WHERE content_id IN (SELECT id FROM content WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%'));
DELETE FROM media_assets WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%');
DELETE FROM content WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%');
DELETE FROM campaign_members WHERE campaign_id IN (SELECT id FROM campaigns WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%'));
DELETE FROM campaigns WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%');
DELETE FROM user_plans WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%test%');
DELETE FROM brand_assets WHERE brand_id IN (SELECT id FROM brands WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%'));
DELETE FROM brands WHERE created_by IN (SELECT id FROM users WHERE email LIKE '%test%');
DELETE FROM users WHERE email LIKE '%test%';
```