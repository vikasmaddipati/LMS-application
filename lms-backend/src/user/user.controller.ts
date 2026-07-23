import {
  Controller, Get, Put, Post, Delete,
  Body, Param, Query, Request,
  UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────

  @Get('admin/dashboard')
  @ApiOperation({ summary: 'Get Admin Institute Dashboard metrics' })
  async getAdminDashboard(@Request() req: any) {
    return this.userService.getAdminDashboard(req.user.tenantId);
  }

  // ─── OWN PROFILE ─────────────────────────────────────────────────────────────

  @Get('me')
  @ApiOperation({ summary: 'Get own profile' })
  async getMe(@Request() req: any) {
    return this.userService.getProfile(req.user.tenantId, req.user.sub);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update own profile' })
  async updateMe(
    @Request() req: any,
    @Body() body: { firstName?: string; lastName?: string; phone?: string; avatarUrl?: string },
  ) {
    return this.userService.updateProfile(req.user.tenantId, req.user.sub, body);
  }

  @Put('me/password')
  @ApiOperation({ summary: 'Change own password' })
  async changePassword(
    @Request() req: any,
    @Body() body: { oldPassword: string; newPassword: string },
  ) {
    return this.userService.changePassword(req.user.tenantId, req.user.sub, body);
  }

  @Get('me/dashboard')
  @ApiOperation({ summary: 'Get personal dashboard stats' })
  async getDashboard(@Request() req: any) {
    return this.userService.getDashboardStats(req.user.tenantId, req.user.sub);
  }

  // ─── SESSION MANAGEMENT ───────────────────────────────────────────────────────

  @Get('me/sessions')
  @ApiOperation({ summary: 'List active sessions' })
  async getSessions(@Request() req: any) {
    return this.userService.getSessions(req.user.sub);
  }

  @Delete('me/sessions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke all sessions' })
  async revokeAllSessions(@Request() req: any) {
    return this.userService.revokeAllSessions(req.user.sub);
  }

  @Delete('me/sessions/:sessionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke a specific session' })
  async revokeSession(@Request() req: any, @Param('sessionId') sessionId: string) {
    return this.userService.revokeSession(req.user.sub, sessionId);
  }

  // ─── ADMIN: USER MANAGEMENT ───────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'List all users in tenant (Admin+)' })
  async listUsers(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('role') role?: string,
    @Query('search') search?: string,
  ) {
    return this.userService.listUsers(req.user.tenantId, {
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
      role,
      search,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Create user in tenant (Admin+)' })
  async createUser(@Request() req: any, @Body() body: any) {
    return this.userService.createUser(req.user.tenantId, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID (Admin+)' })
  async getUserById(@Request() req: any, @Param('id') id: string) {
    return this.userService.getUserById(req.user.tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update user by ID (Admin+)' })
  async updateUser(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.userService.updateUser(req.user.tenantId, id, body);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend a user (Admin+)' })
  async suspendUser(@Request() req: any, @Param('id') id: string) {
    return this.userService.suspendUser(req.user.tenantId, id);
  }

  @Post(':id/unsuspend')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unsuspend a user (Admin+)' })
  async unsuspendUser(@Request() req: any, @Param('id') id: string) {
    return this.userService.unsuspendUser(req.user.tenantId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft-delete a user (Admin+)' })
  async deleteUser(@Request() req: any, @Param('id') id: string) {
    return this.userService.softDeleteUser(req.user.tenantId, id);
  }
}
