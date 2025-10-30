import { Test, TestingModule } from '@nestjs/testing';
import { AppConfigService } from '../../config/app-config.service';
import { PaymentService } from './payment.service';

describe('PaymentService', () => {
  let service: PaymentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        {
          provide: AppConfigService,
          useValue: {
            paystack: {
              secretKey: 'test-secret-key',
              publicKey: 'test-public-key',
              callbackUrl: 'http://localhost:3000/payment/callback',
            },
          },
        },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('initializeTransaction', () => {
    it('should initialize a transaction', async () => {
      const mockResponse = { data: { authorization_url: 'https://paystack.com/pay/123' } };
      jest.spyOn(service['axiosInstance'], 'post').mockResolvedValue(mockResponse as any);

      const result: any = await service.initializeTransaction('test@example.com', 1000, 'ref123');
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('verifyTransaction', () => {
    it('should verify a transaction', async () => {
      const mockResponse = { data: { status: 'success' } };
      jest.spyOn(service['axiosInstance'], 'get').mockResolvedValue(mockResponse as any);

      const result = await service.verifyTransaction('ref123');
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('createCustomer', () => {
    it('should create a customer', async () => {
      const mockResponse = { data: { customer_code: 'CUS_123' } };
      jest.spyOn(service['axiosInstance'], 'post').mockResolvedValue(mockResponse as any);

      const result = await service.createCustomer('test@example.com', 'John', 'Doe');
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('handleWebhook', () => {
    it('should handle charge.success event', () => {
      const event = { event: 'charge.success', data: {} };
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.handleWebhook(event);
      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should handle unknown event', () => {
      const event = { event: 'unknown.event', data: {} };
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      service.handleWebhook(event);
      expect(consoleSpy).toHaveBeenCalledWith('Unhandled webhook event:', 'unknown.event');
    });
  });
});
