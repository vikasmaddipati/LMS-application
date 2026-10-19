import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationPreferenceService } from './notification-preference.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Student Notifications & Preferences')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller(['notifications', 'notification'])
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly preferenceService: NotificationPreferenceService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated student notifications' })
  async getNotifications(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('unread') unread?: string,
    @Query('type') type?: string,
  ) {
    return this.notificationService.getUserNotifications(
      req.user.tenantId,
      req.user.sub,
      Number(page) || 1,
      Number(limit) || 20,
      unread !== undefined ? unread === 'true' : undefined,
      type,
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count badge' })
  async getUnreadCount(@Request() req: any) {
    return this.notificationService.getUnreadCount(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get user notification preferences' })
  async getPreferences(@Request() req: any) {
    return this.preferenceService.getPreferences(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update user notification preferences' })
  async updatePreferences(@Request() req: any, @Body() dto: any) {
    return this.preferenceService.updatePreferences(
      req.user.tenantId,
      req.user.sub,
      dto,
    );
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all student notifications as read' })
  async markAllAsRead(@Request() req: any) {
    return this.notificationService.markAllAsRead(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark single notification as read' })
  async markAsRead(@Request() req: any, @Param('id') id: string) {
    return this.notificationService.markAsRead(
      req.user.tenantId,
      req.user.sub,
      id,
    );
  }
}
