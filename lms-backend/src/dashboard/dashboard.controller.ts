import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise Dynamic Student Dashboard Aggregation Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({
    summary: 'Single aggregated dynamic student dashboard endpoint',
  })
  async getDashboard(@Request() req: any) {
    return this.dashboardService.getAggregatedStudentDashboard(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('student')
  @ApiOperation({
    summary: 'Student dashboard alias endpoint',
  })
  async getStudentDashboard(@Request() req: any) {
    return this.dashboardService.getAggregatedStudentDashboard(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('continue-learning')
  @ApiOperation({ summary: 'Get continue learning card' })
  async getContinueLearning(@Request() req: any) {
    return this.dashboardService.getContinueLearning(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('live-classes')
  @ApiOperation({ summary: 'Get upcoming live classes' })
  async getLiveClasses(@Request() req: any) {
    return this.dashboardService.getLiveClasses(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('assignments')
  @ApiOperation({ summary: 'Get pending assignments' })
  async getAssignments(@Request() req: any) {
    return this.dashboardService.getPendingAssignments(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('tests')
  @ApiOperation({ summary: "Get today's tests" })
  async getTests(@Request() req: any) {
    return this.dashboardService.getTodaysTests(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('announcements')
  @ApiOperation({ summary: 'Get announcements' })
  async getAnnouncements(@Request() req: any) {
    return this.dashboardService.getAnnouncements(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Post('preferences')
  @ApiOperation({
    summary: 'Save student dashboard preferences (widget layout)',
  })
  async savePreferences(@Request() req: any, @Body() body: any) {
    return this.dashboardService.saveDashboardPreferences(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }
}
