import { IsUUID } from 'class-validator';

export class ShareBrandWithCampaignDto {
  @IsUUID()
  campaignId: string;
}
