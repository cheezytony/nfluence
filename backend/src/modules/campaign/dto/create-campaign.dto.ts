import { IsString, IsOptional, IsNumber, Min, MaxLength } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  @MaxLength(100)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  budget?: number;
}
