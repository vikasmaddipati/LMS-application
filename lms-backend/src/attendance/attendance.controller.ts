import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { BatchAttendanceDto } from './dto/mark-attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('mark')
  async markBatchAttendance(@Request() req: any, @Body() dto: BatchAttendanceDto) {
    const tenantId = req.user?.tenantId || 'default';
    return this.attendanceService.markBatchAttendance(tenantId, dto);
  }

  @Post('livekit-join')
  async recordLiveKitJoin(
    @Request() req: any,
    @Body() dto: { sessionId: string; durationMinutes?: number }
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const userId = req.user?.userId || req.user?.sub;
    return this.attendanceService.recordLiveKitJoin(tenantId, userId, dto.sessionId, dto.durationMinutes);
  }

  @Get('history/:studentId')
  async getStudentAttendanceHistory(@Request() req: any, @Param('studentId') studentId: string) {
    const tenantId = req.user?.tenantId || 'default';
    return this.attendanceService.getStudentAttendanceHistory(tenantId, studentId);
  }

  @Get('overview')
  async getInstructorAttendanceOverview(@Request() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    return this.attendanceService.getInstructorAttendanceOverview(tenantId);
  }
}
