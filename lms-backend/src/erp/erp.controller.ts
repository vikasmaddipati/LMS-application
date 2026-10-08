import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Request,
  Response as ResDecorator,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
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

  @Get('invoices/:id/pdf')
  @ApiOperation({ summary: 'Download ERP GST Invoice PDF document' })
  async downloadInvoicePdf(
    @Param('id') id: string,
    @Request() req: any,
    @ResDecorator() res: Response,
  ) {
    const invoice = await this.erpService.getInvoiceById(req.user?.tenantId, id);
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    const pdfBuffer = await this.erpService.generateInvoicePDF(invoice);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="Tax_Invoice_${invoice.invoiceNo}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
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
  @ApiOperation({
    summary: 'Get AI Revenue Intelligence & Multi-Stream Breakdown',
  })
  async getRevenueAnalytics() {
    return this.erpService.getRevenueAnalytics();
  }
}
