import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  async handleRazorpayWebhook(payload: any, signature: string) {
    if (payload.event === 'payment.captured' || payload.event === 'order.paid') {
      const orderId = payload.payload.payment.entity.notes.orderId;
      const transactionId = payload.payload.payment.entity.id;

      if (!orderId) {
        throw new BadRequestException('Order ID missing in webhook payload');
      }

      await this.prisma.extended.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          transactionId: transactionId
        }
      });

      const order = await this.prisma.extended.order.findUnique({
        where: { id: orderId },
        include: { items: true }
      });

      if (order && order.items.length > 0) {
        const enrollments = order.items.map((item: any) => ({
          tenantId: order.tenantId,
          userId: order.userId,
          courseId: item.courseId,
        }));

        await this.prisma.extended.enrollment.createMany({
          data: enrollments,
          skipDuplicates: true
        });

        this.triggerInvoiceGeneration(order.id);
      }
    }
  }

  private triggerInvoiceGeneration(orderId: string) {
    console.log(`[Queue] Triggered Invoice Generation for Order ${orderId}`);
  }

  async checkout(tenantId: string, userId: string, courseId: string) {
    // Simulated Checkout: Find the course price (using a default of 99.00 if course price doesn't exist directly on schema)
    const price = 99.00;

    // Create the order as PAID to simulate a successful checkout immediately
    const order = await this.prisma.extended.order.create({
      data: {
        tenantId,
        userId,
        totalAmount: price,
        netAmount: price,
        status: 'PAID',
        paymentDriver: 'SIMULATED',
        transactionId: `txn_${Date.now()}`,
        items: {
          create: [{
            courseId,
            price
          }]
        }
      }
    });

    // Grant access to course by creating enrollment
    await this.prisma.extended.enrollment.create({
      data: {
        tenantId,
        userId,
        courseId,
      }
    });

    return order;
  }

  async getOrders(tenantId: string, userId: string) {
    return this.prisma.extended.order.findMany({
      where: { tenantId, userId },
      include: {
        items: {
          include: { course: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
