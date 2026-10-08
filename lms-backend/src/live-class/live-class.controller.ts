import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Response } from 'express';

import { WebinarSimulationService } from './webinar-simulation.service';

@ApiTags('Live Classes & Virtual Classroom')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller(['live-class', 'live-classes'])
export class LiveClassController {
  private readonly logger = new Logger(LiveClassController.name);
  constructor(
    private readonly liveClassService: LiveClassService,
    private readonly simulationService: WebinarSimulationService,
  ) {}

  @Post('token')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate LiveKit Virtual Classroom signed Host token (Instructors only)' })
  async generateToken(
    @Request() req: any,
    @Body('roomName') roomName: string,
    @Body('userName') userName?: string,
  ) {
    const role = (req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from generating host tokens.');
    }
    return this.liveClassService.generateRoomToken(
      roomName || 'lms-room-1',
      req.user?.sub || req.user?.userId,
      req.user?.role || 'INSTRUCTOR',
      userName,
    );
  }

  @Get('token')
  @ApiOperation({ summary: 'Get LiveKit Virtual Classroom token via GET query' })
  async getTokenByQuery(
    @Request() req: any,
    @Query('room') roomName?: string,
    @Query('userName') userName?: string,
  ) {
    return this.liveClassService.generateRoomToken(
      roomName || 'lms-room-1',
      req.user.sub || req.user.userId,
      req.user.role || 'INSTRUCTOR',
      userName,
    );
  }

  @Post(['', 'create'])
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Instructor creates and schedules a new Live Class' })
  async createLiveClass(
    @Request() req: any,
    @Body()
    dto: {
      title: string;
      courseId: string;
      subjectId?: string;
      batchId?: string;
      description?: string;
      provider?: string;
      scheduledAt?: string;
      durationMinutes?: number;
    },
  ) {
    const role = (req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from creating live classes.');
    }
    return this.liveClassService.createLiveClass(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      dto,
      req.user?.role,
    );
  }

  @Post('start')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor starts an instant Live Class' })
  async startInstantLiveClass(
    @Request() req: any,
    @Body('courseId') courseId?: string,
    @Body('title') title?: string,
  ) {
    this.logger.log(`[Pipeline Step 1: Controller] Reached POST /live-class/start | User: ${req.user?.sub} | Role: ${req.user?.role}`);
    const role = String(req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from starting live classes.');
    }
    this.logger.log(`[Pipeline Step 2: Guard] Auth & Role Guard Validated | User: ${req.user?.sub}`);
    return this.liveClassService.startLiveClassById(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      undefined,
      courseId,
      title,
      req.user?.role,
    );
  }

  @Post(':id/start')
  @Patch(':id/start')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Instructor starts a scheduled Live Class by ID' })
  async startLiveClassById(
    @Request() req: any,
    @Param('id') id: string,
    @Body('courseId') courseId?: string,
    @Body('title') title?: string,
  ) {
    this.logger.log(`[Pipeline Step 1: Controller] Reached POST /live-class/${id}/start | User: ${req.user?.sub} | Role: ${req.user?.role}`);
    const role = String(req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from starting live classes.');
    }
    this.logger.log(`[Pipeline Step 2: Guard] Auth & Role Guard Validated | User: ${req.user?.sub}`);
    return this.liveClassService.startLiveClassById(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      courseId,
      title,
      req.user?.role,
    );
  }

  @Post(':id/end')
  @Patch(':id/end')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor ends a Live Class (Publishes LiveClassEndedEvent)' })
  async endLiveClassById(@Request() req: any, @Param('id') id: string) {
    const instructorId = req.user?.sub || req.user?.userId || 'unknown-instructor';
    this.logger.log(`[Pipeline Step 1: Controller Reached] Method: endLiveClassById | Instructor ID: "${instructorId}" | Session ID: "${id}"`);
    const role = (req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from ending live classes.');
    }
    this.logger.log(`[Pipeline Step 2: Guard Validated] User: "${instructorId}" passed Role & Auth Guard.`);
    return this.liveClassService.endLiveClassById(
      req.user?.tenantId || 'default',
      instructorId,
      id,
      req.user?.role,
    );
  }

  @Post('end-room')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Teacher ends LiveKit room session' })
  async endLiveClassRoom(@Request() req: any, @Body('roomName') roomName: string) {
    return this.liveClassService.endLiveClassRoom(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      roomName || 'room-basics',
    );
  }

  @Get('my')
  @Get('student/dashboard')
  @ApiOperation({ summary: 'Get categorized student live classes (Today Only by default)' })
  async getMyLiveClasses(
    @Request() req: any,
    @Query('todayOnly') todayOnly?: string,
  ) {
    const isTodayOnly = todayOnly === 'false' ? false : true;
    return this.liveClassService.getMyLiveClasses(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      req.user?.role,
      isTodayOnly,
    );
  }

  @Get('webinars')
  @ApiOperation({ summary: 'List scheduled and simulated webinars' })
  async getWebinars(@Request() req: any) {
    return this.liveClassService.getWebinars(req.user?.tenantId || 'default');
  }

  @Get('instructor/dashboard')
  @UseGuards(RolesGuard)
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Get instructor live class management metrics & dashboard (Today Only by default)' })
  async getInstructorDashboard(
    @Request() req: any,
    @Query('todayOnly') todayOnly?: string,
  ) {
    const isTodayOnly = todayOnly === 'false' ? false : true;
    return this.liveClassService.getInstructorDashboard(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      isTodayOnly,
    );
  }

  @Get('history')
  @ApiOperation({ summary: 'Get paginated Live Class History with date, course, subject, and status filters' })
  async getLiveClassHistory(
    @Request() req: any,
    @Query() query: any,
  ) {
    return this.liveClassService.getLiveClassHistory(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      req.user?.role || 'STUDENT',
      query,
    );
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get enterprise live class analytics and dynamic chart datasets' })
  async getAnalytics(
    @Request() req: any,
    @Query('period') period?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const role = (req.user?.role || req.user?.userRole || 'STUDENT').toUpperCase();
    return this.liveClassService.getAnalytics(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      role,
      period,
      startDate,
      endDate,
    );
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get historical live class reports' })
  async getReports(
    @Request() req: any,
    @Query('type') type?: string,
    @Query('period') period?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const role = (req.user?.role || req.user?.userRole || 'STUDENT').toUpperCase();
    return this.liveClassService.getHistoricalReports(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      role,
      type,
      period,
      startDate,
      endDate,
    );
  }

  @Get('reports/export')
  @ApiOperation({ summary: 'Export historical live class reports as CSV' })
  async exportReports(
    @Request() req: any,
    @Res() res: Response,
    @Query('type') type?: string,
    @Query('period') period?: string,
  ) {
    const role = (req.user?.role || req.user?.userRole || 'STUDENT').toUpperCase();
    const csv = await this.liveClassService.exportReportsCsv(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      role,
      type,
      period,
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="live-class-report-${type || 'analytics'}.csv"`);
    return res.status(200).send(csv);
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get Live Classroom tenant settings & configurable termination policies' })
  async getLiveClassSettings(@Request() req: any) {
    return this.liveClassService.getLiveClassSettings(req.user?.tenantId || 'default');
  }

  @Patch('settings')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin updates Live Classroom settings & automatic termination timeout' })
  async updateLiveClassSettings(@Request() req: any, @Body() dto: any) {
    return this.liveClassService.updateLiveClassSettings(req.user?.tenantId || 'default', dto);
  }

  @Post(':id/extend')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor extends live class session duration' })
  async extendSession(
    @Request() req: any,
    @Param('id') id: string,
    @Body('extendMinutes') extendMinutes: number,
  ) {
    return this.liveClassService.extendSession(
      req.user?.tenantId || 'default',
      id,
      extendMinutes || 15,
    );
  }

  @Post(':id/terminate')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually/Automatically terminate live class session' })
  async terminateSession(
    @Request() req: any,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.liveClassService.terminateSession(
      req.user?.tenantId || 'default',
      id,
      reason || 'MANUAL',
    );
  }

  @Patch(':id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor updates a scheduled Live Class' })
  async updateLiveClass(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    const role = (req.user?.role || req.user?.userRole || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from modifying live classes.');
    }
    return this.liveClassService.updateLiveClass(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      dto,
      role,
    );
  }

  @Delete(':id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor cancels or deletes a Live Class' })
  async deleteLiveClass(@Request() req: any, @Param('id') id: string) {
    const role = (req.user?.role || req.user?.userRole || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from deleting live classes.');
    }
    return this.liveClassService.deleteLiveClass(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      role,
    );
  }

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Student joins Live Class (Validates enrollment & generates unique JWT token)' })
  async joinLiveClass(@Request() req: any, @Param('id') id: string) {
    const userRole = (req.user?.role || req.user?.userRole || 'STUDENT').toUpperCase();
    const tenantId = req.headers?.['x-tenant-slug'] || req.headers?.['x-tenant-id'] || req.user?.tenantId || 'default';
    return this.liveClassService.joinLiveClass(
      tenantId,
      req.user?.sub || req.user?.userId,
      id,
      userRole,
    );
  }

  @Get(':id/attendance/export')
  @ApiOperation({ summary: 'Export live class attendance as CSV' })
  async exportAttendance(@Param('id') id: string, @Res() res: Response) {
    const csv = await this.liveClassService.exportAttendanceCsv(id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="attendance-${id}.csv"`);
    return res.status(200).send(csv);
  }

  @Post(':id/whiteboard/toggle')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor toggles student whiteboard annotation permission' })
  async toggleWhiteboardPermission(
    @Param('id') id: string,
    @Body('allow') allow: boolean,
  ) {
    return this.liveClassService.toggleWhiteboardPermission(id, !!allow);
  }

  @Post(':id/mute-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Host mutes all student microphones' })
  async muteAllParticipants(@Param('id') id: string) {
    return this.liveClassService.muteAllParticipants(id);
  }

  @Post(':id/lock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Host locks or unlocks the meeting room' })
  async lockRoom(@Param('id') id: string, @Body('isLocked') isLocked: boolean) {
    return this.liveClassService.lockRoom(id, !!isLocked);
  }

  @Post('check-conflict')
  @ApiOperation({ summary: 'Check scheduling conflict for instructor or course' })
  async checkConflict(
    @Request() req: any,
    @Body() dto: { instructorId?: string; courseId?: string; scheduledAt: string; durationMinutes?: number; excludeSessionId?: string },
  ) {
    return this.liveClassService.checkConflict(
      req.user?.tenantId || 'default',
      dto.instructorId || req.user?.sub || req.user?.userId,
      dto.courseId || 'ALL',
      dto.scheduledAt,
      dto.durationMinutes || 60,
      dto.excludeSessionId,
    );
  }

  @Patch(':id/reschedule')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Instructor reschedules a live class' })
  async rescheduleLiveClass(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: { newScheduledAt: string; newDurationMinutes?: number },
  ) {
    return this.liveClassService.rescheduleLiveClass(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      dto.newScheduledAt,
      dto.newDurationMinutes,
    );
  }

  @Get('export-ics-all')
  @Get('export-ics')
  @ApiOperation({ summary: 'Export live classes as iCal .ics file' })
  async exportIcsAll(@Request() req: any, @Res() res: Response) {
    const ics = await this.liveClassService.generateIcsExport(req.user?.tenantId || 'default', req.user?.sub || req.user?.userId);
    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', `attachment; filename="live-classes.ics"`);
    return res.status(200).send(ics);
  }

  @Get(':id/export-ics')
  @ApiOperation({ summary: 'Export single live class as iCal .ics file' })
  async exportIcsSingle(@Request() req: any, @Param('id') id: string, @Res() res: Response) {
    const ics = await this.liveClassService.generateIcsExport(req.user?.tenantId || 'default', req.user?.sub || req.user?.userId, id);
    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', `attachment; filename="live-class-${id}.ics"`);
    return res.status(200).send(ics);
  }

  // -----------------------------------------------------------------------------
  // RECORDED LIVE CLASSES ENDPOINTS
  // -----------------------------------------------------------------------------

  @Get('recordings/search')
  @ApiOperation({ summary: 'Search recorded live classes by course, module, day, title, date' })
  async searchRecordings(@Request() req: any, @Query('q') query: string) {
    return this.liveClassService.searchRecordings(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      query || '',
    );
  }

  @Get('recordings')
  @ApiOperation({ summary: 'Get recorded live classes filtered by courseId, moduleId, dayId, status' })
  async getRecordings(
    @Request() req: any,
    @Query('courseId') courseId?: string,
    @Query('moduleId') moduleId?: string,
    @Query('dayId') dayId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.liveClassService.getRecordings(
      req.user?.tenantId || 'default',
      { courseId, moduleId, dayId, status, search },
    );
  }

  @Get('recordings/:id')
  @ApiOperation({ summary: 'Get recording details and student progress position' })
  async getRecordingById(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.getRecordingById(
      req.user?.tenantId || 'default',
      id,
      req.user?.sub || req.user?.userId,
    );
  }

  @Patch('recordings/:id/progress')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Save student recording watched position in seconds' })
  async saveRecordingProgress(
    @Request() req: any,
    @Param('id') id: string,
    @Body('positionSec') positionSec: number,
  ) {
    return this.liveClassService.saveRecordingProgress(
      req.user?.sub || req.user?.userId,
      id,
      Number(positionSec) || 0,
    );
  }

  @Patch('recordings/:id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor updates recording (rename, allowDownload, status)' })
  async updateRecording(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.liveClassService.updateRecording(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      dto,
    );
  }

  @Delete('recordings/:id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor deletes recording' })
  async deleteRecording(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.deleteRecording(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
    );
  }

  @Post('simulate/:id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start a simulated webinar session with automated chat messages' })
  async startSimulation(@Param('id') id: string) {
    return this.simulationService.startSimulation(id);
  }

  @Post('simulate/:id/end')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'End an active simulated webinar session' })
  async endSimulation(@Param('id') id: string) {
    return this.simulationService.endSimulation(id);
  }
}

// Controller alias mapping for /live-classes
@ApiTags('Live Classes & Virtual Classroom')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('live-classes')
export class LiveClassesPluralController {
  constructor(private readonly liveClassService: LiveClassService) {}

  @Get('my')
  @ApiOperation({ summary: 'Get categorized student live classes' })
  async getMyLiveClasses(@Request() req: any) {
    return this.liveClassService.getMyLiveClasses(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      req.user?.role,
    );
  }
}
