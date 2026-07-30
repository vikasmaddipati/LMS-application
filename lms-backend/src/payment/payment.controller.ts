import { Controller, Post, Body, Req, Res, Headers, Get, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Payment & Course Checkout')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('webhook/razorpay')
  @ApiOperation({ summary: 'Webhook endpoint for Razorpay payment captured events' })
  async handleRazorpayWebhook(@Body() payload: any, @Headers('x-razorpay-signature') signature: string, @Res() res: any) {
    await this.paymentService.handleRazorpayWebhook(payload, signature);
    return res.status(200).send({ status: 'ok' });
  }

  @Post('create-razorpay-order')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Razorpay Order with server-side price calculation and duplicate check' })
  async createRazorpayOrder(
    @Req() req: any,
    @Body('courseIds') courseIds: string[],
    @Body('courseId') singleCourseId?: string,
    @Body('couponCode') couponCode?: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    const targetCourseIds = courseIds || (singleCourseId ? [singleCourseId] : []);
    return this.paymentService.createRazorpayOrder(tenantId, userId, targetCourseIds, couponCode);
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cryptographically verify Razorpay signature and execute atomic enrollment transaction' })
  async verifyPayment(
    @Req() req: any,
    @Body() payload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      orderId: string;
      paymentMethod?: string;
    },
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    return this.paymentService.verifyRazorpayPayment(tenantId, userId, payload);
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Process checkout, create enrollment, and auto-subscribe to Live Class notifications' })
  async checkout(@Req() req: any, @Body('courseId') courseId: string) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    return this.paymentService.checkout(tenantId, userId, courseId || 'c1');
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get student payment history and invoices' })
  async getPaymentHistory(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    const history = await this.paymentService.getPaymentHistory(tenantId, userId);
    return { status: 'success', data: history };
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all past orders/purchases for the student' })
  async getOrders(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    const orders = await this.paymentService.getOrders(tenantId, userId);
    return { status: 'success', data: orders };
  }
}

// Additional Controller mapping for API versioned route /api/v1/payment
@ApiTags('Payment & Course Checkout')
@Controller('api/v1/payment')
export class ApiVersionPaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-razorpay-order')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createRazorpayOrder(
    @Req() req: any,
    @Body('courseIds') courseIds: string[],
    @Body('courseId') singleCourseId?: string,
    @Body('couponCode') couponCode?: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    const targetCourseIds = courseIds || (singleCourseId ? [singleCourseId] : []);
    return this.paymentService.createRazorpayOrder(tenantId, userId, targetCourseIds, couponCode);
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async verifyPayment(
    @Req() req: any,
    @Body() payload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      orderId: string;
      paymentMethod?: string;
    },
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    return this.paymentService.verifyRazorpayPayment(tenantId, userId, payload);
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async checkout(@Req() req: any, @Body('courseId') courseId: string) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    return this.paymentService.checkout(tenantId, userId, courseId || 'c1');
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getOrders(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.sub || req.user?.userId;
    const orders = await this.paymentService.getOrders(tenantId, userId);
    return { status: 'success', data: orders };
  }
}
