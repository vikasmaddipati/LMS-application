import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Analytics & Institutional Intelligence')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('admin')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get institutional admin analytics' })
  async getAdminAnalytics(@Request() req: any) {
    const tenantId = req.user.tenantId || 'default';
    return this.analyticsService.getAdminAnalytics(tenantId);
  }

  @Get('instructor')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get instructor analytics & performance metrics' })
  async getInstructorAnalytics(@Request() req: any) {
    const tenantId = req.user.tenantId || 'default';
    const userId = req.user.sub || req.user.userId;
    return this.analyticsService.getInstructorAnalytics(tenantId, userId);
  }

  @Get('student')
  @ApiOperation({ summary: 'Get personal student learning analytics' })
  async getStudentAnalytics(@Request() req: any) {
    const tenantId = req.user.tenantId || 'default';
    const userId = req.user.sub || req.user.userId;
    return this.analyticsService.getStudentAnalytics(tenantId, userId);
  }

  @Get('platform')
  @Roles('SUPER_ADMIN')
  @ApiOperation({ summary: 'Get global multi-tenant platform analytics (SuperAdmin only)' })
  async getPlatformAnalytics() {
    return this.analyticsService.getPlatformAnalytics();
  }
}
