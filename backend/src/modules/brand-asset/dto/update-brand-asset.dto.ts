import { PartialType } from '@nestjs/mapped-types';
import { CreateBrandAssetDto } from './create-brand-asset.dto';

export class UpdateBrandAssetDto extends PartialType(CreateBrandAssetDto) {}
