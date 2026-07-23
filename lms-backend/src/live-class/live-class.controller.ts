import { Controller, Post, Body, Req, UseGuards, Headers, UnauthorizedException } from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import * as crypto from 'crypto';

@Controller('api/v1/live')
export class LiveClassController {
  constructor(private readonly liveClassService: LiveClassService) {}

  @Post('join-room')
  @UseGuards(JwtAuthGuard)
  async joinRoom(@Body() body: { roomName: string }, @Req() req: any) {
    const userId = req.user.sub;
    const role = req.user.role; // e.g. INSTRUCTOR, STUDENT
    return this.liveClassService.generateRoomToken(body.roomName, userId, role);
  }

  @Post('schedule')
  @UseGuards(JwtAuthGuard)
  async scheduleLiveClass(@Body() body: any, @Req() req: any) {
    // Scaffold implementation for scheduling a class and creating a LiveKit room
    // The real implementation would persist to DB and optionally pre-create room via LiveKit Server SDK
    return {
      success: true,
      data: {
        id: 'lc_' + Date.now(),
        roomName: body.roomName,
        scheduledAt: body.scheduledAt,
        status: 'SCHEDULED'
      }
    };
  }

  @Post('webhook')
  async handleWebhook(
    @Body() payload: any,
    @Headers('authorization') authHeader: string
  ) {
    // In production, we verify the authorization header using LiveKit API secret
    // const hash = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('base64');
    // if (!authHeader || authHeader !== hash) throw new UnauthorizedException();

    await this.liveClassService.handleLiveKitWebhook(payload);
    return { success: true };
  }
}
