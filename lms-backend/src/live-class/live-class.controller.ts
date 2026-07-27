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
  @ApiOperation({ summary: 'Generate LiveKit Virtual Classroom signed JWT token' })
  async generateToken(@Request() req: any, @Body('roomName') roomName: string, @Body('userName') userName?: string) {
    return this.liveClassService.generateRoomToken(roomName || 'lms-room-1', req.user.sub, req.user.role, userName);
  }

  @Post('create-room')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create & schedule LiveKit virtual classroom' })
  async createRoom(@Request() req: any, @Body() dto: { title: string; courseId?: string; startTime?: string }) {
    return this.liveClassService.createRoom(req.user.tenantId, req.user.sub, dto);
  }

  @Post('delete-room')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete LiveKit virtual classroom' })
  async deleteRoom(@Request() req: any, @Body('roomName') roomName: string) {
    return this.liveClassService.deleteRoom(req.user.tenantId, roomName);
  }

  @Get('rooms')
  @ApiOperation({ summary: 'List active LiveKit virtual classrooms' })
  async listRooms(@Request() req: any) {
    return this.liveClassService.getLiveSessions(req.user.tenantId);
  }

  @Get('participants/:room')
  @ApiOperation({ summary: 'Get active LiveKit classroom participants' })
  async getParticipants(@Param('room') room: string) {
    return this.liveClassService.getParticipants(room);
  }

  @Post('end-room')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'End LiveKit classroom and trigger AI post-class summary' })
  async endRoom(@Request() req: any, @Body('roomName') roomName: string) {
    return this.liveClassService.endRoom(req.user.tenantId, roomName);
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

  @Post('post-summary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate post-class AI summary, notes & follow-up quiz' })
  async generatePostClassSummary(@Request() req: any, @Body('roomName') roomName: string, @Body('transcript') transcript?: string) {
    return this.liveClassService.generatePostClassAutomation(req.user.tenantId, roomName || 'main-room', transcript);
  }
}
