import { Controller, Post, Get, Body, Param, Headers } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('initialize')
  async initializeTransaction(
    @Body()
    body: {
      email: string;
      amount: number;
      reference: string;
      metadata?: Record<string, any>;
    },
  ): Promise<any> {
    return this.paymentService.initializeTransaction(
      body.email,
      body.amount,
      body.reference,
      body.metadata,
    );
  }

  @Get('verify/:reference')
  async verifyTransaction(@Param('reference') reference: string): Promise<any> {
    return this.paymentService.verifyTransaction(reference);
  }

  @Post('customer')
  async createCustomer(
    @Body() body: { email: string; firstName?: string; lastName?: string },
  ): Promise<any> {
    return this.paymentService.createCustomer(body.email, body.firstName, body.lastName);
  }

  @Get('customer/:email')
  async getCustomer(@Param('email') email: string): Promise<any> {
    return this.paymentService.getCustomer(email);
  }

  @Post('plan')
  async createPlan(@Body() body: { name: string; amount: number; interval: string }): Promise<any> {
    return this.paymentService.createPlan(body.name, body.amount, body.interval);
  }

  @Post('subscription')
  async subscribeCustomer(
    @Body() body: { customerId: string; planCode: string; startDate?: string },
  ): Promise<any> {
    return this.paymentService.subscribeCustomer(body.customerId, body.planCode, body.startDate);
  }

  @Post('webhook')
  handleWebhook(@Body() event: Record<string, any>): { status: string } {
    // TODO: Verify webhook signature for security
    this.paymentService.handleWebhook(event);
    return { status: 'success' };
  }
}
