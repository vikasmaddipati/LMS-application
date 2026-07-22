import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Tenant Management')
@Controller('api/v1/tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  // NOTE: This endpoint should be protected by a SuperAdmin Guard in production.
  @Post()
  @ApiOperation({ summary: 'Provision a new Tenant (Organization).' })
  @ApiResponse({ status: 201, description: 'Tenant created.' })
  async createTenant(@Body() createTenantDto: CreateTenantDto) {
    const result = await this.tenantService.createTenant(createTenantDto);
    return { status: 'success', data: result };
  }

  @Get('domain/:domain')
  @ApiOperation({ summary: 'Fetch tenant branding settings by custom domain (Used by Flutter App).' })
  async getTenantByDomain(@Param('domain') domain: string) {
    const result = await this.tenantService.getTenantByDomain(domain);
    return { status: 'success', data: result };
  }
}
