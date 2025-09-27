import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campaign, CampaignStatus } from './campaign.entity';
import { CampaignMember } from '../campaign-member/campaign-member.entity';
import { User } from '../user/user.entity';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { InviteUserDto } from './dto/invite-user.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class CampaignService {
  constructor(
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
    @InjectRepository(CampaignMember)
    private readonly campaignMemberRepository: Repository<CampaignMember>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly userService: UserService,
  ) {}

  async create(createCampaignDto: CreateCampaignDto, userId: string): Promise<Campaign> {
    // Check if user can create campaigns (only SMEs)
    const canCreate = await this.userService.canCreateCampaigns(userId);
    if (!canCreate) {
      throw new ForbiddenException('Only SMEs can create campaigns');
    }

    const campaign = this.campaignRepository.create({
      ...createCampaignDto,
      createdById: userId,
      budget: createCampaignDto.budget || 0,
    });

    return this.campaignRepository.save(campaign);
  }

  async findAll(userId: string): Promise<Campaign[]> {
    // Get campaigns where user is the creator or a member
    const campaigns = await this.campaignRepository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.createdBy', 'createdBy')
      .leftJoinAndSelect('campaign.members', 'members')
      .leftJoinAndSelect('members.user', 'memberUser')
      .leftJoinAndSelect('campaign.brandAssets', 'brandAssets')
      .where('campaign.createdById = :userId', { userId })
      .orWhere('members.userId = :userId', { userId })
      .getMany();

    return campaigns;
  }

  async findOne(id: string, userId: string): Promise<Campaign> {
    const campaign = await this.campaignRepository.findOne({
      where: { id },
      relations: ['createdBy', 'members', 'members.user', 'brandAssets', 'contents'],
    });

    if (!campaign) {
      throw new NotFoundException(`Campaign with ID ${id} not found`);
    }

    // Check if user can access this campaign
    const canAccess = this.canAccessCampaign(userId, campaign);
    if (!canAccess) {
      throw new ForbiddenException('You do not have access to this campaign');
    }

    return campaign;
  }

  async update(
    id: string,
    updateCampaignDto: UpdateCampaignDto,
    userId: string,
  ): Promise<Campaign> {
    const campaign = await this.findOne(id, userId);

    // Only campaign creator can update
    if (campaign.createdById !== userId) {
      throw new ForbiddenException('Only campaign creator can update the campaign');
    }

    // Validate status transitions
    if (updateCampaignDto.status) {
      this.validateStatusTransition(campaign.status, updateCampaignDto.status);
    }

    Object.assign(campaign, updateCampaignDto);
    return this.campaignRepository.save(campaign);
  }

  async remove(id: string, userId: string): Promise<void> {
    const campaign = await this.findOne(id, userId);

    // Only campaign creator can delete
    if (campaign.createdById !== userId) {
      throw new ForbiddenException('Only campaign creator can delete the campaign');
    }

    // Only draft campaigns can be deleted
    if (campaign.status !== 'draft') {
      throw new ForbiddenException('Only draft campaigns can be deleted');
    }

    await this.campaignRepository.remove(campaign);
  }

  async inviteUser(
    campaignId: string,
    inviteUserDto: InviteUserDto,
    userId: string,
  ): Promise<void> {
    const campaign = await this.findOne(campaignId, userId);

    // Only campaign creator can invite users
    if (campaign.createdById !== userId) {
      throw new ForbiddenException('Only campaign creator can invite users');
    }

    // Check if user to invite exists and is an Nfluencer
    const userToInvite = await this.userRepository.findOne({
      where: { id: inviteUserDto.userId },
    });

    if (!userToInvite) {
      throw new NotFoundException('User to invite not found');
    }

    // Check if user is an Nfluencer (assuming any non-SME user can be invited)
    const canCreateCampaigns = await this.userService.canCreateCampaigns(inviteUserDto.userId);
    if (canCreateCampaigns) {
      throw new BadRequestException('Cannot invite SME users to campaigns');
    }

    // Check if user is already a member or has a pending invitation
    const existingMembership = await this.campaignMemberRepository.findOne({
      where: {
        campaignId,
        userId: inviteUserDto.userId,
      },
    });

    if (existingMembership) {
      if (existingMembership.status === 'accepted') {
        throw new BadRequestException('User is already a member of this campaign');
      } else if (existingMembership.status === 'invited') {
        throw new BadRequestException('User has already been invited to this campaign');
      }
    }

    // Create invitation
    const campaignMember = this.campaignMemberRepository.create({
      campaignId,
      userId: inviteUserDto.userId,
      status: 'invited',
    });

    await this.campaignMemberRepository.save(campaignMember);
  }

  async respondToInvitation(campaignId: string, accept: boolean, userId: string): Promise<void> {
    const campaignMember = await this.campaignMemberRepository.findOne({
      where: {
        campaignId,
        userId,
      },
      relations: ['campaign'],
    });

    if (!campaignMember) {
      throw new NotFoundException('Invitation not found');
    }

    if (campaignMember.status !== 'invited') {
      throw new BadRequestException('No pending invitation found');
    }

    campaignMember.status = accept ? 'accepted' : 'declined';
    if (accept) {
      campaignMember.joinedAt = new Date();
    }

    await this.campaignMemberRepository.save(campaignMember);
  }

  async getCampaignMembers(campaignId: string, userId: string): Promise<CampaignMember[]> {
    // Verify user can access the campaign
    await this.findOne(campaignId, userId);

    return this.campaignMemberRepository.find({
      where: { campaignId },
      relations: ['user'],
    });
  }

  // Helper methods
  private canAccessCampaign(userId: string, campaign: Campaign): boolean {
    // Campaign creator
    if (campaign.createdById === userId) {
      return true;
    }

    // Campaign member
    return campaign.members?.some((member) => member.userId === userId) || false;
  }

  private validateStatusTransition(currentStatus: CampaignStatus, newStatus: CampaignStatus): void {
    const validTransitions: Record<string, string[]> = {
      draft: ['active', 'cancelled'],
      active: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    };

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new BadRequestException(
        `Cannot change campaign status from ${currentStatus} to ${newStatus}`,
      );
    }
  }

  // Business logic methods
  async getActiveCampaigns(userId: string): Promise<Campaign[]> {
    const campaigns = await this.findAll(userId);
    return campaigns.filter((campaign) => campaign.status === 'active');
  }

  async getCampaignsByStatus(userId: string, status: CampaignStatus): Promise<Campaign[]> {
    const campaigns = await this.findAll(userId);
    return campaigns.filter((campaign) => campaign.status === status);
  }

  async getPendingInvitations(userId: string): Promise<CampaignMember[]> {
    return this.campaignMemberRepository.find({
      where: {
        userId,
        status: 'invited',
      },
      relations: ['campaign', 'campaign.createdBy'],
    });
  }
}
