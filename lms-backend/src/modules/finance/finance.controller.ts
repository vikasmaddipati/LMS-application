// @ts-nocheck
import { Controller, Get, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrismaService } from '../../core/prisma/prisma.service';

@ApiTags('Finance & EMI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/finance')
export class FinanceController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('orders/emi')
  @ApiOperation({
    summary: 'Fetch all active EMI orders and schedule statuses for student',
  })
  async getStudentEmiOrders(@Req() req: any) {
    return this.prisma.order.findMany({
      where: {
        userId: req.user.id,
        paymentType: 'EMI',
      },
      include: {
        emiSchedules: {
          orderBy: { installmentNo: 'asc' },
        },
      },
    });
  }
}
