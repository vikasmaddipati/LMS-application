// @ts-nocheck
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class EmiCronService {
  private readonly logger = new Logger(EmiCronService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleOverdueEmiSchedules() {
    this.logger.log('Running daily EMI status audit...');

    const today = new Date();

    // 1. Mark unpaid installments past due date as OVERDUE
    const overdueSchedules = await this.prisma.emiSchedule.updateMany({
      where: {
        status: 'UNPAID',
        dueDate: { lt: today },
      },
      data: { status: 'OVERDUE' },
    });

    this.logger.log(
      `Marked ${overdueSchedules.count} EMI schedules as OVERDUE.`,
    );

    // 2. Query Orders with severely overdue schedules (> 14 days)
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const defaultedOrders = await this.prisma.order.findMany({
      where: {
        status: 'ACTIVE',
        paymentType: 'EMI',
        emiSchedules: {
          some: {
            status: 'OVERDUE',
            dueDate: { lt: fourteenDaysAgo },
          },
        },
      },
      select: { id: true, userId: true, tenantId: true },
    });

    // 3. Set defaulted status for orders past the grace period
    for (const order of defaultedOrders) {
      await this.prisma.order.update({
        where: { id: order.id },
        data: { status: 'DEFAULTED' },
      });

      this.logger.warn(
        `Order ${order.id} for User ${order.userId} flagged as DEFAULTED due to unpaid EMI.`,
      );
    }
  }
}
