import { Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Gamification')
@Controller('api/v1/gamification')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('student/me')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Get the logged-in student gamification profile' })
  async getProfile(@Req() req: any) {
    const studentId = req.user.userId;
    const tenantId = req.user.tenantId;
    const profile = await this.gamificationService.getProfile(tenantId, studentId);
    return { status: 'success', data: profile };
  }

  @Post('student/me/activity')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Log a learning activity to earn points and streaks' })
  async logActivity(@Req() req: any) {
    const studentId = req.user.userId;
    const tenantId = req.user.tenantId;
    const updated = await this.gamificationService.logActivity(tenantId, studentId);
    return { status: 'success', data: updated };
  }
}
