import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
  Res,
  ForbiddenException,
} from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('Live Classes & Virtual Classroom')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('live-class')
export class LiveClassController {
  constructor(private readonly liveClassService: LiveClassService) {}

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

  @Post('create')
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
    const role = String(req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from starting live classes.');
    }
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
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor starts a scheduled Live Class by ID' })
  async startLiveClassById(
    @Request() req: any,
    @Param('id') id: string,
    @Body('courseId') courseId?: string,
    @Body('title') title?: string,
  ) {
    const role = String(req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from starting live classes.');
    }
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
    const role = (req.user?.role || '').toUpperCase();
    if (role === 'STUDENT') {
      throw new ForbiddenException('Students are strictly forbidden from ending live classes.');
    }
    return this.liveClassService.endLiveClassById(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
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
  @ApiOperation({ summary: 'Get categorized student live classes (Upcoming, Live Now, Completed, Missed)' })
  async getMyLiveClasses(@Request() req: any) {
    return this.liveClassService.getMyLiveClasses(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      req.user?.role,
    );
  }

  @Get('instructor/dashboard')
  @UseGuards(RolesGuard)
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN')
  @ApiOperation({ summary: 'Get instructor live class management metrics & dashboard' })
  async getInstructorDashboard(@Request() req: any) {
    return this.liveClassService.getInstructorDashboard(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
    );
  }

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Student joins Live Class (Validates enrollment & generates unique JWT token)' })
  async joinLiveClass(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.joinLiveClass(
      req.user?.tenantId || 'default',
      req.user?.sub || req.user?.userId,
      id,
      req.user?.role || 'STUDENT',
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
