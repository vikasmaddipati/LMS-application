import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { StudyPlannerService } from './study-planner.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('AI Study Planner')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('study-planner')
export class StudyPlannerController {
  constructor(private readonly plannerService: StudyPlannerService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate AI personalized study plan' })
  async generatePlan(@Request() req: any, @Body() body: any) {
    return this.plannerService.generatePlan(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Get('today')
  @ApiOperation({ summary: "Get today's active study plan" })
  async getTodayPlan(@Request() req: any) {
    return this.plannerService.getTodayPlan(req.user.tenantId, req.user.sub);
  }

  @Get('week')
  @ApiOperation({ summary: 'Get weekly study schedule matrix' })
  async getWeeklyPlan(@Request() req: any) {
    return this.plannerService.getWeeklyPlan(req.user.tenantId, req.user.sub);
  }

  @Post('complete-session')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark study session completed' })
  async completeSession(@Body('sessionId') sessionId: string) {
    return this.plannerService.completeSession(sessionId);
  }

  @Post('reschedule')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reschedule unfinished study sessions' })
  async reschedule(@Request() req: any) {
    return this.plannerService.reschedule(req.user.tenantId, req.user.sub);
  }

  @Post('goals')
  @ApiOperation({ summary: 'Create a new learning goal' })
  async createGoal(
    @Request() req: any,
    @Body() body: { title: string; targetDate: string },
  ) {
    return this.plannerService.createGoal(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Get('goals')
  @ApiOperation({ summary: 'List learning goals' })
  async getGoals(@Request() req: any) {
    return this.plannerService.getGoals(req.user.tenantId, req.user.sub);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get study planner productivity analytics' })
  async getAnalytics(@Request() req: any) {
    return this.plannerService.getAnalytics(req.user.tenantId, req.user.sub);
  }
}
