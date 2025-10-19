import { Controller, Get, Post, Put, Delete, Body, Param, Req, UseGuards } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post()
  async subscribe(@Req() req: any, @Body() dto: CreateSubscriptionDto) {
    const userId = req.user.id; // Assuming auth guard sets req.user
    return this.subscriptionService.subscribeUser(userId, dto);
  }

  @Get()
  async listSubscriptions(@Req() req: any) {
    const userId = req.user.id;
    return this.subscriptionService.listSubscriptions(userId);
  }

  @Get(':id')
  async getSubscription(@Req() req: any, @Param('id') subscriptionId: string) {
    const userId = req.user.id;
    return this.subscriptionService.getSubscription(userId, subscriptionId);
  }

  @Put(':id/cancel')
  async cancelSubscription(@Req() req: any, @Param('id') subscriptionId: string) {
    const userId = req.user.id;
    return this.subscriptionService.cancelSubscription(userId, subscriptionId);
  }

  @Put(':id/change-plan')
  async changePlan(
    @Req() req: any,
    @Param('id') subscriptionId: string,
    @Body() dto: { newPlanId: string },
  ) {
    const userId = req.user.id;
    return this.subscriptionService.changePlan(userId, subscriptionId, dto.newPlanId);
  }

  @Post('webhook')
  async handleWebhook(@Body() event: any) {
    return this.subscriptionService.handleProviderWebhook(event);
  }
}
