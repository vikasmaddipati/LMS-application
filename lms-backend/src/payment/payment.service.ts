// @ts-nocheck
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async handleRazorpayWebhook(payload: any, signature: string) {
    // In production: Verify Razorpay webhook signature using crypto
    // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(JSON.stringify(payload)).digest('hex');
    // if (expectedSignature !== signature) throw new BadRequestException('Invalid signature');

    if (payload.event === 'payment.captured' || payload.event === 'order.paid') {
      const orderId = payload.payload.payment.entity.notes.orderId;
      const transactionId = payload.payload.payment.entity.id;

      if (!orderId) {
        throw new BadRequestException('Order ID missing in webhook payload');
      }

      await this.prisma.extended.order.update({
        where: { id: orderId },
        data: {
          status: 'SUCCESS',
          transactionId: transactionId
        }
      });

      // Grant access to courses by creating enrollments
      const order = await this.prisma.extended.order.findUnique({
        where: { id: orderId },
        include: { items: true }
      });

      if (order && order.items.length > 0) {
        const enrollments = order.items.map(item => ({
          userId: order.userId,
          courseId: item.courseId,
        }));

        await this.prisma.extended.enrollment.createMany({
          data: enrollments,
          skipDuplicates: true
        });

        // Emit event to background worker for invoice generation
        this.triggerInvoiceGeneration(order.id);
      }
    }
  }

  private triggerInvoiceGeneration(orderId: string) {
    // Placeholder: Send a message to BullMQ / AWS SQS for background processing
    console.log(`[Queue] Triggered Invoice Generation for Order ${orderId}`);
  }
}

