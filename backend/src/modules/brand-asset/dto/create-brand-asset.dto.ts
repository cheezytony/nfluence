import { IsString, IsEnum, IsUrl, IsUUID } from 'class-validator';
import type { BrandAssetType } from '../brand-asset.entity';

export class CreateBrandAssetDto {
  @IsString()
  name: string;

  @IsEnum(['logo', 'template', 'font', 'color', 'image'])
  type: BrandAssetType;

  @IsUrl()
  url: string;

  @IsUUID()
  brandId: string;
}
