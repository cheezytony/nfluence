import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Content, ContentStatus } from './content.entity';
import { Campaign } from '../campaign/campaign.entity';
import { CreateContentDto } from './dto/create-content.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(Content)
    private readonly contentRepository: Repository<Content>,
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    private readonly userService: UserService,
  ) {}

  async create(createContentDto: CreateContentDto, userId: string): Promise<Content> {
    const { campaignId, ...contentData } = createContentDto;

    // Validate campaign access if provided
    let campaign: Campaign | null;
    if (campaignId) {
      campaign = await this.campaignRepository.findOne({
        where: { id: campaignId },
        relations: ['members'],
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      // Check if user can create content for this campaign
      const canAccessCampaign = this.canAccessCampaign(userId, campaign);
      if (!canAccessCampaign) {
        throw new ForbiddenException('You do not have access to this campaign');
      }
    }

    const content = this.contentRepository.create({
      ...contentData,
      createdById: userId,
      campaignId,
    });

    return this.contentRepository.save(content);
  }

  async findAll(
    userId: string,
    filters?: {
      status?: ContentStatus;
      campaignId?: string;
      page?: number;
      limit?: number;
    },
  ): Promise<{ data: Content[]; total: number; page: number; limit: number }> {
    const { status, campaignId, page = 1, limit = 20 } = filters || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.contentRepository
      .createQueryBuilder('content')
      .leftJoinAndSelect('content.createdBy', 'createdBy')
      .leftJoinAndSelect('content.campaign', 'campaign')
      .leftJoinAndSelect('content.mediaAssets', 'mediaAssets')
      .leftJoinAndSelect('content.publications', 'publications')
      .where('content.createdById = :userId', { userId });

    // Add campaign content if user is a member
    queryBuilder.orWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('cm.campaignId')
        .from('campaign_member', 'cm')
        .where('cm.userId = :userId', { userId })
        .getQuery();
      return 'content.campaignId IN ' + subQuery;
    });

    if (status) {
      queryBuilder.andWhere('content.status = :status', { status });
    }

    if (campaignId) {
      queryBuilder.andWhere('content.campaignId = :campaignId', { campaignId });
    }

    queryBuilder.orderBy('content.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string, userId: string): Promise<Content> {
    const content = await this.contentRepository.findOne({
      where: { id },
      relations: ['createdBy', 'campaign', 'mediaAssets', 'publications'],
    });

    if (!content) {
      throw new NotFoundException(`Content with ID ${id} not found`);
    }

    // Check if user can access this content
    const canAccess = await this.canAccessContent(userId, content);
    if (!canAccess) {
      throw new ForbiddenException('You do not have access to this content');
    }

    return content;
  }

  async update(id: string, updateContentDto: UpdateContentDto, userId: string): Promise<Content> {
    const content = await this.findOne(id, userId);

    // Only allow updates to draft content
    if (content.status !== ContentStatus.DRAFT) {
      throw new ForbiddenException('Can only update content in draft status');
    }

    // Validate campaign access if changing campaign
    if (updateContentDto.campaignId && updateContentDto.campaignId !== content.campaignId) {
      const campaign = await this.campaignRepository.findOne({
        where: { id: updateContentDto.campaignId },
        relations: ['members'],
      });

      if (!campaign) {
        throw new NotFoundException('Campaign not found');
      }

      const canAccessCampaign = this.canAccessCampaign(userId, campaign);
      if (!canAccessCampaign) {
        throw new ForbiddenException('You do not have access to this campaign');
      }
    }

    Object.assign(content, updateContentDto);
    return this.contentRepository.save(content);
  }

  async remove(id: string, userId: string): Promise<void> {
    const content = await this.findOne(id, userId);

    // Only allow deletion of draft content
    if (content.status !== ContentStatus.DRAFT) {
      throw new ForbiddenException('Can only delete content in draft status');
    }

    await this.contentRepository.remove(content);
  }

  async publish(
    id: string,
    userId: string,
    platforms?: string[],
    scheduledAt?: Date,
  ): Promise<Content> {
    const content = await this.findOne(id, userId);

    if (content.status !== ContentStatus.DRAFT) {
      throw new ForbiddenException('Content is already published or scheduled');
    }

    // Use provided platforms or existing platforms
    const platformsToPublish = platforms || content.platforms;
    if (!platformsToPublish || platformsToPublish.length === 0) {
      throw new ForbiddenException('No platforms specified for publishing');
    }

    // Update content status
    content.status = scheduledAt ? ContentStatus.SCHEDULED : ContentStatus.PUBLISHED;
    if (scheduledAt) {
      content.scheduledAt = scheduledAt;
    } else {
      content.publishedAt = new Date();
    }

    return this.contentRepository.save(content);
  }

  // Helper methods for access control
  private async canAccessContent(userId: string, content: Content): Promise<boolean> {
    // User owns the content
    if (content.createdById === userId) {
      return true;
    }

    // Content belongs to a campaign the user is a member of
    if (content.campaignId) {
      const campaign = await this.campaignRepository.findOne({
        where: { id: content.campaignId },
        relations: ['members'],
      });

      if (campaign) {
        return this.canAccessCampaign(userId, campaign);
      }
    }

    return false;
  }

  private canAccessCampaign(userId: string, campaign: Campaign): boolean {
    // Campaign owner
    if (campaign.createdById === userId) {
      return true;
    }

    // Campaign member
    return campaign.members?.some((member) => member.userId === userId) || false;
  }

  // Business logic methods
  async getContentByStatus(userId: string, status: ContentStatus): Promise<Content[]> {
    const result = await this.findAll(userId, { status, limit: 1000 });
    return result.data;
  }

  async getContentByCampaign(userId: string, campaignId: string): Promise<Content[]> {
    const result = await this.findAll(userId, { campaignId, limit: 1000 });
    return result.data;
  }

  async duplicateContent(id: string, userId: string): Promise<Content> {
    const originalContent = await this.findOne(id, userId);

    const { id: _, ...contentData } = originalContent;
    void _;

    const duplicatedContent = this.contentRepository.create({
      ...contentData,
      title: `${contentData.title} (Copy)`,
      status: ContentStatus.DRAFT,
      scheduledAt: undefined,
      publishedAt: undefined,
      createdById: userId,
    });

    return this.contentRepository.save(duplicatedContent);
  }
}
