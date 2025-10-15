import { Controller, Post, Body, Get, Param, Patch, Delete } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandAssetService } from '../brand-asset/brand-asset.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { ShareBrandWithCampaignDto } from '../brand-asset/dto/share-brand-with-campaign.dto';

@Controller('brands')
export class BrandController {
  constructor(
    private readonly brandService: BrandService,
    private readonly brandAssetService: BrandAssetService,
  ) {}

  @Post()
  async create(@Body() createBrandDto: CreateBrandDto) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.create(createBrandDto, userId);
  }

  @Get('user/all')
  async findAllByUser() {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.findAllByUser(userId);
  }

  @Get('shared')
  async findSharedBrands() {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.findAllSharedBrands(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.findOne(id, userId);
  }

  @Get(':id/statistics')
  async getBrandStatistics(@Param('id') id: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.getBrandStatistics(id, userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateBrandDto: UpdateBrandDto) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.update(id, updateBrandDto, userId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandService.remove(id, userId);
  }

  // Brand sharing endpoints
  @Post(':id/share')
  async shareBrandWithCampaign(
    @Param('id') brandId: string,
    @Body() shareBrandDto: ShareBrandWithCampaignDto,
  ) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.shareBrandWithCampaign(brandId, shareBrandDto.campaignId, userId);
  }

  @Delete(':id/campaigns/:campaignId')
  async removeBrandFromCampaign(
    @Param('id') brandId: string,
    @Param('campaignId') campaignId: string,
  ) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.removeBrandFromCampaign(brandId, campaignId, userId);
  }
}
