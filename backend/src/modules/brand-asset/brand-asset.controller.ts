import { Controller, Post, Body, Get, Param, Patch, Delete } from '@nestjs/common';
import { BrandAssetService } from './brand-asset.service';
import { CreateBrandAssetDto } from './dto/create-brand-asset.dto';
import { UpdateBrandAssetDto } from './dto/update-brand-asset.dto';

@Controller('brand-assets')
export class BrandAssetController {
  constructor(private readonly brandAssetService: BrandAssetService) {}

  @Post()
  async create(@Body() createBrandAssetDto: CreateBrandAssetDto) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.create(createBrandAssetDto, userId);
  }

  @Get('brand/:brandId')
  async findAllByBrand(@Param('brandId') brandId: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.findAllByBrand(brandId, userId);
  }

  @Get('user/all')
  async findAllByUser() {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.findAllByUser(userId);
  }

  @Get('shared')
  async findSharedAssets() {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.findSharedAssetsForUser(userId);
  }

  @Get('campaign/:campaignId')
  async findAssetsForCampaign(@Param('campaignId') campaignId: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.findAssetsForCampaign(campaignId, userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.findOne(id, userId);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateBrandAssetDto: UpdateBrandAssetDto) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.update(id, updateBrandAssetDto, userId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    // For now, we'll use a hardcoded user ID - in a real app this would come from auth
    const userId = 'user-123';
    return this.brandAssetService.remove(id, userId);
  }
}
