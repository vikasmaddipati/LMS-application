import { Controller, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('api/v1/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('webhook/razorpay')
  @HttpCode(200)
  async razorpayWebhook(
    @Body() payload: any,
    @Headers('x-razorpay-signature') signature: string
  ) {
    await this.paymentService.handleRazorpayWebhook(payload, signature);
    return { status: 'ok' };
  }
}
