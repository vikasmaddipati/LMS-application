import {
  Controller, Post, Get, Body, Param, Query, Request, UseGuards, HttpCode, HttpStatus
} from '@nestjs/common';
import { ErpService } from './erp.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Finance ERP & Academic Batch Management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('erp')
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Get('invoices')
  @ApiOperation({ summary: 'Get ERP GST Invoices with 18% Tax breakdown' })
  async getInvoices(@Request() req: any) {
    return this.erpService.getInvoices(req.user.tenantId);
  }

  @Get('revenue-split')
  @ApiOperation({ summary: 'Calculate 70/20/10 Stakeholder Revenue Split' })
  async calculateRevenueSplit(@Query('amount') amount: number) {
    return this.erpService.calculateRevenueSplit(Number(amount) || 4999.0);
  }

  @Get('batches')
  @ApiOperation({ summary: 'List all academic batches (JEE, NEET, UPSC)' })
  async getBatches(@Request() req: any) {
    return this.erpService.getBatches(req.user.tenantId);
  }

  @Post('batches')
  @ApiOperation({ summary: 'Create new academic batch' })
  async createBatch(@Request() req: any, @Body() body: any) {
    return this.erpService.createBatch(req.user.tenantId, body);
  }

  @Get('revenue-analytics')
  @ApiOperation({ summary: 'Get AI Revenue Intelligence & Multi-Stream Breakdown' })
  async getRevenueAnalytics() {
    return this.erpService.getRevenueAnalytics();
  }
}

