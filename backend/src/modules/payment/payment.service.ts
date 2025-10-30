import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { AppConfigService } from '../../config/app-config.service';

@Injectable()
export class PaymentService {
  private axiosInstance: AxiosInstance;

  constructor(private readonly configService: AppConfigService) {
    this.axiosInstance = axios.create({
      baseURL: 'https://api.paystack.co',
      headers: {
        Authorization: `Bearer ${this.configService.paystack.secretKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Initialize a payment transaction
   */
  async initializeTransaction(
    email: string,
    amount: number,
    reference: string,
    metadata?: Record<string, any>,
  ): Promise<any> {
    const payload = {
      email,
      amount: amount * 100, // Paystack expects amount in kobo (for NGN)
      reference,
      callback_url: this.configService.paystack.callbackUrl,
      metadata,
    };

    const response = await this.axiosInstance.post('/transaction/initialize', payload);
    return response.data;
  }

  /**
   * Verify a payment transaction
   */
  async verifyTransaction(reference: string): Promise<any> {
    const response = await this.axiosInstance.get(`/transaction/verify/${reference}`);
    return response.data;
  }

  /**
   * Create a subscription plan on Paystack
   */
  async createPlan(name: string, amount: number, interval: string): Promise<any> {
    const payload = {
      name,
      amount: amount * 100,
      interval, // daily, weekly, monthly, yearly
    };

    const response = await this.axiosInstance.post('/plan', payload);
    return response.data;
  }

  /**
   * Subscribe a customer to a plan
   */
  async subscribeCustomer(customerId: string, planCode: string, startDate?: string): Promise<any> {
    const payload = {
      customer: customerId,
      plan: planCode,
      start_date: startDate,
    };

    const response = await this.axiosInstance.post('/subscription', payload);
    return response.data;
  }

  /**
   * Create a customer on Paystack
   */
  async createCustomer(email: string, firstName?: string, lastName?: string): Promise<any> {
    const payload = {
      email,
      first_name: firstName,
      last_name: lastName,
    };

    const response = await this.axiosInstance.post('/customer', payload);
    return response.data;
  }

  /**
   * Get customer details
   */
  async getCustomer(email: string): Promise<any> {
    const response = await this.axiosInstance.get(`/customer/${encodeURIComponent(email)}`);
    return response.data;
  }

  /**
   * Handle Paystack webhook
   */
  handleWebhook(event: Record<string, any>): void {
    // Process webhook events like charge.success, subscription.create, etc.
    switch (event.event) {
      case 'charge.success':
        // Handle successful payment
        break;
      case 'subscription.create':
        // Handle subscription creation
        break;
      case 'subscription.disable':
        // Handle subscription cancellation
        break;
      default:
        console.log('Unhandled webhook event:', event.event);
    }
  }
}
