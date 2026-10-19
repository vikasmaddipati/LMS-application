import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Put,
  Delete,
  Query,
  Req,
} from '@nestjs/common';

import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { WhiteLabelDto } from './dto/whitelabel.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Tenant Management')
@Controller(['tenants', 'api/v1/tenants'])
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all tenants (Admin & SuperAdmin).' })
  async getAllTenants(@Query() query: any) {
    const result = await this.tenantService.findAllOrgs(query);
    return {
      status: 'success',
      data: result.data,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Provision a new Tenant (Organization).' })
  @ApiResponse({ status: 201, description: 'Tenant created.' })
  async createTenant(@Body() createTenantDto: CreateTenantDto) {
    const result = await this.tenantService.createOrg(createTenantDto);
    return { status: 'success', data: result };
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get global SaaS metrics (SuperAdmin only).' })
  async getSystemStats() {
    const result = await this.tenantService.getSystemStats();
    return { status: 'success', data: result };
  }

  @Get('superadmin/overview-stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get Super Admin CEO SaaS Telemetry & Financial Metrics',
  })
  async getSaaSOverviewStats() {
    return this.tenantService.getSaaSOverviewStats();
  }

  @Get('feature-flags')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get SaaS Feature Flags list' })
  async getFeatureFlags(@Query('tenantId') tenantId: string) {
    return this.tenantService.getFeatureFlags(tenantId);
  }

  @Get('analytics/dropout-risk')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get AI Dropout Risk Prediction list' })
  async getDropoutRisks(@Query('tenantId') tenantId: string) {
    return this.tenantService.getDropoutRisks(tenantId);
  }

  @Get('analytics/video-heatmap')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get AI Video Heatmap analytics' })
  async getVideoHeatmaps(@Query('tenantId') tenantId: string) {
    return this.tenantService.getVideoHeatmaps(tenantId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get tenant by id' })
  async getTenantById(@Param('id') id: string) {
    const result = await this.tenantService.findOrgById(id);
    return { status: 'success', data: result };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update tenant by id' })
  async updateTenant(@Param('id') id: string, @Body() dto: UpdateTenantDto) {
    const result = await this.tenantService.updateOrg(id, dto);
    return { status: 'success', data: result };
  }

  @Post(':id/suspend')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Suspend tenant' })
  async suspendTenant(@Param('id') id: string) {
    const result = await this.tenantService.suspendOrg(id);
    return { status: 'success', data: result };
  }

  @Post(':id/activate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Activate tenant' })
  async activateTenant(@Param('id') id: string) {
    const result = await this.tenantService.activateOrg(id);
    return { status: 'success', data: result };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Soft delete tenant' })
  async deleteTenant(@Param('id') id: string) {
    const result = await this.tenantService.deleteOrg(id);
    return { status: 'success', data: result };
  }

  @Get(':id/stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get tenant stats' })
  async getTenantStats(@Param('id') id: string) {
    const result = await this.tenantService.getOrgStats(id);
    return { status: 'success', data: result };
  }

  @Get(':id/whitelabel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get White Label config for tenant' })
  async getWhiteLabel(@Param('id') id: string, @Req() req: any) {
    const targetId = (id === 'current' || !id) ? (req.user?.tenantId || id) : id;
    const result = await this.tenantService.getWhiteLabel(targetId);
    return { status: 'success', data: result };
  }

  @Put(':id/whitelabel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update White Label config for tenant' })
  async updateWhiteLabel(@Param('id') id: string, @Body() dto: WhiteLabelDto, @Req() req: any) {
    const targetId = (id === 'current' || !id) ? (req.user?.tenantId || id) : id;
    const result = await this.tenantService.updateWhiteLabel(targetId, dto);
    return { status: 'success', data: result };
  }

  @Post(':id/impersonate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Audit-logged 1-click tenant impersonation for platform owner',
  })
  async impersonateTenant(@Req() req: any, @Param('id') id: string) {
    return this.tenantService.impersonateTenant(
      req.user?.sub || 'SUPER_ADMIN',
      id,
    );
  }
}
