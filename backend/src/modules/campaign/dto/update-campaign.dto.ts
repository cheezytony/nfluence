import { IsString, IsOptional, IsNumber, Min, MaxLength, IsIn } from 'class-validator';
import type { CampaignStatus } from '../campaign.entity';

export class UpdateCampaignDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  budget?: number;

  @IsIn(['draft', 'active', 'completed', 'cancelled'])
  @IsOptional()
  status?: CampaignStatus;
}
