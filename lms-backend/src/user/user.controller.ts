import {
  Controller,
  Get,
  Put,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, AnyFilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { UserService } from './user.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ─── PROFILE & PROFILE COMPLETION APIs ────────────────────────────────────────

  @Get('profile')
  @ApiOperation({ summary: 'Get full user profile with completion percentage' })
  async getProfile(@Request() req: any) {
    return this.userService.getFullProfile(req.user.tenantId, req.user.sub);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update full profile and recompute completion' })
  async updateProfile(@Request() req: any, @Body() body: any) {
    return this.userService.updateFullProfile(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Post('profile/avatar')
  @ApiOperation({ summary: 'Upload profile photo avatar' })
  @UseInterceptors(
    AnyFilesInterceptor({
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
      fileFilter: (req, file, cb) => {
        const isImage =
          !file.mimetype ||
          file.mimetype.startsWith('image/') ||
          file.mimetype === 'application/octet-stream' ||
          /\.(jpg|jpeg|png|webp)$/i.test(file.originalname);

        if (!isImage) {
          return cb(null, false);
        }
        cb(null, true);
      },
      storage: diskStorage({
        destination: (req, file, cb) => {
          const dir = join(process.cwd(), 'uploads', 'avatars');
          if (!existsSync(dir)) {
            mkdirSync(dir, { recursive: true });
          }
          cb(null, dir);
        },
        filename: (req, file, cb) => {
          const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const ext = extname(file.originalname).toLowerCase() || '.jpg';
          cb(null, `avatar-${uniqueSuffix}${ext}`);
        },
      }),
    }),
  )
  async uploadAvatar(
    @Request() req: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const file = files && files.length > 0 ? files[0] : null;
    if (!file) {
      throw new BadRequestException({
        success: false,
        message: 'No file received or invalid image file.',
      });
    }
    const userId = req.user?.sub || req.user?.id || req.user?.userId;
    const tenantId = req.user?.tenantId || 'default';
    const avatarUrl = `http://localhost:5000/uploads/avatars/${file.filename}`;
    await this.userService.updateAvatarUrl(tenantId, userId, avatarUrl);
    return { success: true, avatarUrl };
  }

  @Delete('profile/avatar')
  @ApiOperation({ summary: 'Remove profile photo avatar' })
  async removeAvatar(@Request() req: any) {
    const userId = req.user?.sub || req.user?.id || req.user?.userId;
    const tenantId = req.user?.tenantId || 'default';
    await this.userService.updateAvatarUrl(tenantId, userId, null);
    return { success: true, avatarUrl: null };
  }

  @Get('profile/completion')
  @ApiOperation({ summary: 'Get profile completion checklist and progress' })
  async getProfileCompletion(@Request() req: any) {
    const full = await this.userService.getFullProfile(
      req.user.tenantId,
      req.user.sub,
    );
    return full.completion;
  }

  @Get('profile/status')
  @ApiOperation({ summary: 'Check onboarding and profile status' })
  async getProfileStatus(@Request() req: any) {
    const full = await this.userService.getFullProfile(
      req.user.tenantId,
      req.user.sub,
    );
    return {
      isOnboardingDone: full.profile?.isOnboardingDone ?? false,
      completionPct: full.completion.percentage,
      isComplete: full.completion.isComplete,
    };
  }

  @Get('users/me/preferences')
  @ApiOperation({ summary: 'Get user preferences and notification settings' })
  async getPreferences(@Request() req: any) {
    return this.userService.getUserPreferences(req.user.tenantId, req.user.sub);
  }

  @Put('users/me/preferences')
  @ApiOperation({
    summary: 'Update user preferences and notification settings',
  })
  async updatePreferences(@Request() req: any, @Body() body: any) {
    return this.userService.updateUserPreferences(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Post('profile/avatar')
  @ApiOperation({ summary: 'Update user profile avatar' })
  async updateAvatar(@Request() req: any, @Body() body: { avatarUrl: string }) {
    return this.userService.updateAvatar(
      req.user.tenantId,
      req.user.sub,
      body.avatarUrl,
    );
  }

  @Delete('profile/avatar')
  @ApiOperation({ summary: 'Remove user profile avatar' })
  async deleteAvatar(@Request() req: any) {
    return this.userService.deleteAvatar(req.user.tenantId, req.user.sub);
  }

  // ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────
 
   @Get('users/admin/dashboard')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @ApiOperation({ summary: 'Get Admin Institute Dashboard metrics' })
   async getAdminDashboard(@Request() req: any) {
     return this.userService.getAdminDashboard(req.user.tenantId);
   }

   // ─── OWN PROFILE ─────────────────────────────────────────────────────────────

   @Get('users/me')
   @ApiOperation({ summary: 'Get own profile' })
   async getMe(@Request() req: any) {
     return this.userService.getProfile(req.user.tenantId, req.user.sub);
   }

   @Put('users/me')
   @ApiOperation({ summary: 'Update own profile' })
   async updateMe(@Request() req: any, @Body() body: any) {
     return this.userService.updateProfile(
       req.user.tenantId,
       req.user.sub,
       body,
     );
   }

   @Patch('users/me')
   @ApiOperation({ summary: 'Update own profile (PATCH)' })
   async patchMe(@Request() req: any, @Body() body: any) {
     return this.userService.updateProfile(
       req.user.tenantId,
       req.user.sub,
       body,
     );
   }

   @Put('users/me/password')
   @ApiOperation({ summary: 'Change own password' })
   async changePassword(
     @Request() req: any,
     @Body() body: { oldPassword: string; newPassword: string },
   ) {
     return this.userService.changePassword(
       req.user.tenantId,
       req.user.sub,
       body,
     );
   }

   @Get('users/me/dashboard')
   @ApiOperation({ summary: 'Get personal dashboard stats' })
   async getDashboard(@Request() req: any) {
     return this.userService.getDashboardStats(req.user.tenantId, req.user.sub);
   }

   // ─── SESSION MANAGEMENT ───────────────────────────────────────────────────────

   @Get('users/me/sessions')
   @ApiOperation({ summary: 'List active sessions' })
   async getSessions(@Request() req: any) {
     return this.userService.getSessions(req.user.sub);
   }

   @Delete('users/me/sessions')
   @HttpCode(HttpStatus.OK)
   @ApiOperation({ summary: 'Revoke all sessions' })
   async revokeAllSessions(@Request() req: any) {
     return this.userService.revokeAllSessions(req.user.sub);
   }

   @Delete('users/me/sessions/:sessionId')
   @HttpCode(HttpStatus.OK)
   @ApiOperation({ summary: 'Revoke a specific session' })
   async revokeSession(
     @Request() req: any,
     @Param('sessionId') sessionId: string,
   ) {
     return this.userService.revokeSession(req.user.sub, sessionId);
   }

   // ─── ADMIN: USER MANAGEMENT ───────────────────────────────────────────────────

   @Get('users')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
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

   @Post('users')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @ApiOperation({ summary: 'Create user in tenant (Admin+)' })
   async createUser(@Request() req: any, @Body() body: any) {
     return this.userService.createUser(req.user.tenantId, body);
   }

   @Get('users/:id')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @ApiOperation({ summary: 'Get user by ID (Admin+)' })
   async getUserById(@Request() req: any, @Param('id') id: string) {
     return this.userService.getUserById(req.user.tenantId, id);
   }

   @Put('users/:id')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @ApiOperation({ summary: 'Update user by ID (Admin+)' })
   async updateUser(
     @Request() req: any,
     @Param('id') id: string,
     @Body() body: any,
   ) {
     return this.userService.updateUser(req.user.tenantId, id, body);
   }

   @Post('users/:id/suspend')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @HttpCode(HttpStatus.OK)
   @ApiOperation({ summary: 'Suspend a user (Admin+)' })
   async suspendUser(@Request() req: any, @Param('id') id: string) {
     return this.userService.suspendUser(req.user.tenantId, id);
   }

   @Post('users/:id/unsuspend')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @HttpCode(HttpStatus.OK)
   @ApiOperation({ summary: 'Unsuspend a user (Admin+)' })
   async unsuspendUser(@Request() req: any, @Param('id') id: string) {
     return this.userService.unsuspendUser(req.user.tenantId, id);
   }

   @Delete('users/:id')
   @UseGuards(RolesGuard)
   @Roles('ADMIN', 'SUPER_ADMIN')
   @HttpCode(HttpStatus.OK)
   @ApiOperation({ summary: 'Soft-delete a user (Admin+)' })
   async deleteUser(@Request() req: any, @Param('id') id: string) {
     return this.userService.softDeleteUser(req.user.tenantId, id);
   }
}
