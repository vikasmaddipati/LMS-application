import { Controller, Post, Body, Req, Res, Headers, Get, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Payment')
@Controller('api/v1/payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('webhook/razorpay')
  @ApiOperation({ summary: 'Webhook endpoint for Razorpay' })
  async handleRazorpayWebhook(@Body() payload: any, @Headers('x-razorpay-signature') signature: string, @Res() res: any) {
    await this.paymentService.handleRazorpayWebhook(payload, signature);
    return res.status(200).send({ status: 'ok' });
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Process a simulated checkout for a course' })
  async checkout(@Req() req: any, @Body('courseId') courseId: string) {
    const tenantId = req.user.tenantId;
    const userId = req.user.userId;
    const order = await this.paymentService.checkout(tenantId, userId, courseId);
    return { status: 'success', data: order };
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all past orders/purchases for the student' })
  async getOrders(@Req() req: any) {
    const tenantId = req.user.tenantId;
    const userId = req.user.userId;
    const orders = await this.paymentService.getOrders(tenantId, userId);
    return { status: 'success', data: orders };
  }
}
