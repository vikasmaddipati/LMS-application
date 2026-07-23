import {
  Controller, Post, Get, Body, Param, Query, Request, UseGuards, HttpCode, HttpStatus
} from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Live Classes, Course Player & Webinars')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('live-class')
export class LiveClassController {
  constructor(private readonly liveClassService: LiveClassService) {}

  @Post('token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate LiveKit Virtual Classroom token' })
  async generateToken(@Request() req: any, @Body('roomName') roomName: string) {
    return this.liveClassService.generateRoomToken(roomName || 'lms-room-1', req.user.sub, req.user.role);
  }

  @Post('notes')
  @ApiOperation({ summary: 'Save timestamped note during video playback' })
  async createLessonNote(
    @Request() req: any,
    @Body('lessonId') lessonId: string,
    @Body('timestamp') timestamp: number,
    @Body('content') content: string
  ) {
    return this.liveClassService.createLessonNote(req.user.sub, lessonId, timestamp || 0, content);
  }

  @Get('notes/:lessonId')
  @ApiOperation({ summary: 'Get student timestamped notes for lesson' })
  async getLessonNotes(@Request() req: any, @Param('lessonId') lessonId: string) {
    return this.liveClassService.getLessonNotes(req.user.sub, lessonId);
  }

  @Post('questions')
  @ApiOperation({ summary: 'Post timestamped question during lesson' })
  async createLessonQuestion(
    @Request() req: any,
    @Body('lessonId') lessonId: string,
    @Body('timestamp') timestamp: number,
    @Body('question') question: string
  ) {
    return this.liveClassService.createLessonQuestion(req.user.sub, lessonId, timestamp || 0, question);
  }

  @Get('questions/:lessonId')
  @ApiOperation({ summary: 'Get timestamped Q&A for lesson' })
  async getLessonQuestions(@Param('lessonId') lessonId: string) {
    return this.liveClassService.getLessonQuestions(lessonId);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get active LiveKit virtual classroom sessions' })
  async getLiveSessions(@Request() req: any) {
    return this.liveClassService.getLiveSessions(req.user.tenantId);
  }

  @Post('sessions/:id/ai-summary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate AI summary after live class ends' })
  async generateAiSessionSummary(@Param('id') id: string) {
    return this.liveClassService.generateAiSessionSummary(id);
  }

  @Get('webinars')
  @ApiOperation({ summary: 'Get Live & Simulated Evergreen Webinars' })
  async getWebinars(@Request() req: any) {
    return this.liveClassService.getWebinars(req.user.tenantId);
  }
}
