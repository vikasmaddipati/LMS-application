import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Gamification & AI Recommendation Ecosystem')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Get user XP, Level, Coins, Streak, Badges and Missions',
  })
  async getUserStats(@Request() req: any) {
    return this.gamificationService.getUserStats(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('profile')
  @ApiOperation({
    summary: 'Get user gamification profile (alias for stats)',
  })
  async getUserProfile(@Request() req: any) {
    return this.gamificationService.getUserStats(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Post('add-xp')
  @ApiOperation({ summary: 'Add XP reward points to user' })
  async addXp(@Request() req: any, @Body('amount') amount: number) {
    return this.gamificationService.addXp(
      req.user.tenantId,
      req.user.sub,
      amount || 50,
    );
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get global & tenant leaderboard rankings' })
  async getLeaderboard(@Request() req: any) {
    return this.gamificationService.getLeaderboard(req.user.tenantId);
  }

  @Post('mission/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete daily mission and claim XP' })
  async completeMission(@Body('missionId') missionId: string) {
    return this.gamificationService.completeMission(missionId);
  }

  @Get('recommendations')
  @ApiOperation({
    summary: 'Get Netflix-style personalized AI learning recommendations',
  })
  async getRecommendations(@Request() req: any) {
    return this.gamificationService.getRecommendations(
      req.user.tenantId,
      req.user.sub,
    );
  }
}
