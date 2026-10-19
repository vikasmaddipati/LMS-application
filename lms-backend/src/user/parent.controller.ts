import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ParentService } from './parent.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Parent Portal')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users/parent')
export class ParentController {
  constructor(private readonly parentService: ParentService) {}

  @Get('insights')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Get consolidated parent command center insights for active child',
  })
  async getInsights(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentInsights(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('children')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get list of linked children/students for parent' })
  async getChildren(@Request() req: any) {
    return this.parentService.getChildren(
      req.user.tenantId,
      req.user.sub || req.user.userId,
    );
  }

  @Post('children/link')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Link student to parent account by email or student ID' })
  async linkChild(
    @Request() req: any,
    @Body() dto: { studentEmailOrId: string; relationship?: string },
  ) {
    return this.parentService.linkChild(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      dto,
    );
  }

  @Get('academics')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get child academic performance, grades, and exams' })
  async getAcademics(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentAcademics(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('attendance')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get child attendance statistics and history' })
  async getAttendance(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentAttendance(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('assignments')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get child homework assignments and submission status' })
  async getAssignments(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentAssignments(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('fees')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get child tuition fee ledger and invoices' })
  async getFees(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentFees(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('notifications')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get notifications for parent and permitted children' })
  async getNotifications(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentNotifications(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('wellbeing')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get child wellbeing and engagement metrics' })
  async getWellbeing(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentWellbeing(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Get('documents')
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get securely isolated documents for child' })
  async getDocuments(
    @Request() req: any,
    @Query('childId') childId?: string,
  ) {
    return this.parentService.getParentDocuments(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      childId,
    );
  }

  @Post('ai-chat')
  @HttpCode(HttpStatus.OK)
  @Roles(Role.PARENT, Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Ask AI Copilot for Parent regarding child academics' })
  async askAiAssistant(
    @Request() req: any,
    @Body() dto: { message: string; childId?: string },
  ) {
    return this.parentService.askAiAssistant(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      dto.message,
      dto.childId,
    );
  }
}
