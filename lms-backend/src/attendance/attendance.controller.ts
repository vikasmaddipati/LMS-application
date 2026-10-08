import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { BatchAttendanceDto } from './dto/mark-attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Live Attendance')
@ApiBearerAuth()
@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('join')
  @ApiOperation({ summary: 'Record student joined live class event' })
  async joinLiveClass(
    @Request() req: any,
    @Body() dto: { liveClassId: string; device?: string; network?: string },
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const studentId = req.user?.sub;
    return this.attendanceService.recordStudentJoin(
      tenantId,
      studentId,
      dto.liveClassId,
      dto.device,
      dto.network,
    );
  }

  @Post('leave')
  @ApiOperation({ summary: 'Record student left live class event' })
  async leaveLiveClass(
    @Request() req: any,
    @Body() dto: { liveClassId: string; durationSeconds?: number },
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const studentId = req.user?.sub;
    return this.attendanceService.recordStudentLeave(
      tenantId,
      studentId,
      dto.liveClassId,
      dto.durationSeconds,
    );
  }

  @Get('history/:studentId')
  @ApiOperation({ summary: 'Get student attendance history' })
  async getStudentAttendanceHistory(
    @Request() req: any,
    @Param('studentId') studentId: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    return this.attendanceService.getStudentAttendanceHistory(
      tenantId,
      studentId,
    );
  }

  @Get('overview')
  @ApiOperation({ summary: 'Get attendance overview for instructor' })
  async getInstructorAttendanceOverview(@Request() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    return this.attendanceService.getInstructorAttendanceOverview(tenantId);
  }

  @Get('students')
  @ApiOperation({ summary: 'Get enrolled students for attendance marking' })
  async getAttendanceStudents(
    @Request() req: any,
    @Query('courseId') courseId?: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub;
    return this.attendanceService.getAttendanceStudents(tenantId, instructorId, courseId);
  }

  @Post('mark')
  @ApiOperation({ summary: 'Mark and save student attendance to database' })
  async markAttendance(
    @Request() req: any,
    @Body() dto: BatchAttendanceDto,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub;
    return this.attendanceService.markAttendance(tenantId, instructorId, dto);
  }
}
