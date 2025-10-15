import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BrandAsset } from './brand-asset.entity';
import { Brand } from '../brand/brand.entity';
import { User } from '../user/user.entity';
import { Campaign } from '../campaign/campaign.entity';
import { CreateBrandAssetDto } from './dto/create-brand-asset.dto';
import { UpdateBrandAssetDto } from './dto/update-brand-asset.dto';

@Injectable()
export class BrandAssetService {
  constructor(
    @InjectRepository(BrandAsset)
    private readonly brandAssetRepository: Repository<BrandAsset>,
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Campaign)
    private readonly campaignRepository: Repository<Campaign>,
  ) {}

  async create(createBrandAssetDto: CreateBrandAssetDto, userId: string): Promise<BrandAsset> {
    // Verify the user owns the brand
    const brand = await this.brandRepository.findOne({
      where: { id: createBrandAssetDto.brandId, createdById: userId },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found or access denied');
    }

    const brandAsset = this.brandAssetRepository.create({
      ...createBrandAssetDto,
      brand,
    });

    return this.brandAssetRepository.save(brandAsset);
  }

  async findAllByBrand(brandId: string, userId: string): Promise<BrandAsset[]> {
    // Verify the user owns the brand
    const brand = await this.brandRepository.findOne({
      where: { id: brandId, createdById: userId },
    });

    if (!brand) {
      throw new NotFoundException('Brand not found or access denied');
    }

    return this.brandAssetRepository.find({
      where: { brandId },
      relations: ['brand'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllByUser(userId: string): Promise<BrandAsset[]> {
    return this.brandAssetRepository.find({
      where: { brand: { createdById: userId } },
      relations: ['brand'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<BrandAsset> {
    const brandAsset = await this.brandAssetRepository.findOne({
      where: { id },
      relations: ['brand', 'brand.createdBy'],
    });

    if (!brandAsset) {
      throw new NotFoundException('Brand asset not found');
    }

    // Check if user owns the brand
    if (brandAsset.brand.createdById !== userId) {
      throw new ForbiddenException('Access denied to this brand asset');
    }

    return brandAsset;
  }

  async update(
    id: string,
    updateBrandAssetDto: UpdateBrandAssetDto,
    userId: string,
  ): Promise<BrandAsset> {
    const brandAsset = await this.findOne(id, userId);

    Object.assign(brandAsset, updateBrandAssetDto);
    return this.brandAssetRepository.save(brandAsset);
  }

  async remove(id: string, userId: string): Promise<void> {
    const brandAsset = await this.findOne(id, userId);
    await this.brandAssetRepository.remove(brandAsset);
  }

  // Asset sharing methods for campaigns
  async findAssetsForCampaign(campaignId: string, userId: string): Promise<BrandAsset[]> {
    // Get the campaign with brand assets
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['brandAssets', 'brandAssets.brand', 'members', 'members.user'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    // Check if user is a member of the campaign or owns the campaign
    const isMember = campaign.members.some((member) => member.userId === userId);
    if (!isMember && campaign.createdById !== userId) {
      throw new ForbiddenException('Access denied to this campaign');
    }

    return campaign.brandAssets;
  }

  async shareBrandWithCampaign(brandId: string, campaignId: string, userId: string): Promise<void> {
    // Verify user owns the brand
    const brand = await this.brandRepository.findOne({
      where: { id: brandId, createdById: userId },
      relations: ['assets'],
    });

    if (!brand) {
      throw new NotFoundException('Brand not found or access denied');
    }

    // Verify campaign exists and user has access
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['brandAssets'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    // Check if user owns the campaign
    if (campaign.createdById !== userId) {
      throw new ForbiddenException('Only campaign owners can share brand assets');
    }

    // Add all brand assets to the campaign
    for (const asset of brand.assets) {
      const isAlreadyShared = campaign.brandAssets.some((existing) => existing.id === asset.id);
      if (!isAlreadyShared) {
        campaign.brandAssets.push(asset);
      }
    }

    await this.campaignRepository.save(campaign);
  }

  async removeBrandFromCampaign(
    brandId: string,
    campaignId: string,
    userId: string,
  ): Promise<void> {
    // Verify user owns the brand or campaign
    const brand = await this.brandRepository.findOne({
      where: { id: brandId },
      relations: ['assets'],
    });

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }

    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId },
      relations: ['brandAssets'],
    });

    if (!campaign) {
      throw new NotFoundException('Campaign not found');
    }

    // Only brand owner or campaign owner can remove brand assets
    if (brand.createdById !== userId && campaign.createdById !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Remove brand assets from campaign
    const assetIdsToRemove = brand.assets.map((asset) => asset.id);
    campaign.brandAssets = campaign.brandAssets.filter(
      (asset) => !assetIdsToRemove.includes(asset.id),
    );

    await this.campaignRepository.save(campaign);
  }

  async findSharedAssetsForUser(userId: string): Promise<BrandAsset[]> {
    // Find all brand assets shared with campaigns the user is a member of
    const campaigns = await this.campaignRepository.find({
      where: {
        members: {
          userId: userId,
        },
      },
      relations: ['brandAssets', 'brandAssets.brand'],
    });

    const sharedAssets: BrandAsset[] = [];
    campaigns.forEach((campaign) => {
      campaign.brandAssets.forEach((asset) => {
        // Only include assets that don't belong to the user
        if (asset.brand.createdById !== userId) {
          const existingAsset = sharedAssets.find((existing) => existing.id === asset.id);
          if (!existingAsset) {
            sharedAssets.push(asset);
          }
        }
      });
    });

    return sharedAssets;
  }
}
