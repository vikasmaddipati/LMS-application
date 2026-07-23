import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ErpService } from './erp.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('ERP & Billing')
@Controller('api/v1/erp')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Get('invoices')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Get all global invoices (Super Admin)' })
  async getAllInvoices() {
    return {
      status: 'success',
      data: await this.erpService.getAllInvoices(),
    };
  }

  @Post('billing-tiers')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new SaaS billing tier (Super Admin)' })
  async createBillingTier(@Body() body: any) {
    return {
      status: 'success',
      data: await this.erpService.createBillingTier(body),
    };
  }
}
