import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { ProviderReadinessService } from './provider-readiness.service';

@ApiTags('Audit Logs')
@Controller(['audit', 'api/v1/audit'])
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
@ApiBearerAuth()
export class AuditController {
  constructor(
    private readonly auditService: AuditService,
    private readonly providerReadinessService: ProviderReadinessService,
  ) {}

  @Get('platform')
  @ApiOperation({ summary: 'Get Platform Audit Logs (SuperAdmin only)' })
  async getPlatformLogs(
    @Query('page') page: string,
    @Query('limit') limit: string,
  ) {
    const p = page ? parseInt(page, 10) : 1;
    const l = limit ? parseInt(limit, 10) : 20;
    return this.auditService.getPlatformLogs(p, l);
  }

  @Get('security')
  @ApiOperation({ summary: 'Get Security Audit Logs (SuperAdmin only)' })
  async getSecurityLogs(
    @Query('page') page: string,
    @Query('limit') limit: string,
  ) {
    const p = page ? parseInt(page, 10) : 1;
    const l = limit ? parseInt(limit, 10) : 20;
    return this.auditService.getSecurityLogs(p, l);
  }

  @Get('health')
  @ApiOperation({ summary: 'Get System Health Metrics (SuperAdmin only)' })
  async getSystemHealth() {
    return this.auditService.getSystemHealth();
  }

  @Get('providers')
  @ApiOperation({ summary: 'Get External Provider Readiness Matrix & Blocker Audit' })
  async getProviderReadiness() {
    return {
      timestamp: new Date().toISOString(),
      matrix: this.providerReadinessService.getMatrix(),
    };
  }
}
