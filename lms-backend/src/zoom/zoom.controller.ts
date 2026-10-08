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
import { ZoomService } from './zoom.service';
import { ZoomSdkService } from './zoom-sdk.service';
import { ZoomAuthService } from './zoom-auth.service';
import { CreateZoomMeetingDto } from './dto/create-zoom-meeting.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('zoom')
@UseGuards(JwtAuthGuard)
export class ZoomController {
  constructor(
    private readonly zoomService: ZoomService,
    private readonly zoomSdkService: ZoomSdkService,
    private readonly zoomAuthService: ZoomAuthService,
  ) {}

  @Post('meetings')
  async createMeeting(@Request() req: any, @Body() dto: CreateZoomMeetingDto) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.userId || req.user?.sub;
    return this.zoomService.createMeeting(tenantId, instructorId, dto);
  }

  @Get('meetings')
  async listMeetings(
    @Request() req: any,
    @Query('courseId') courseId?: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    return this.zoomService.listMeetings(tenantId, courseId);
  }

  @Post('sdk-signature')
  async getSdkSignature(
    @Body() body: { meetingNumber: string; role?: number },
  ) {
    return this.zoomSdkService.generateSdkSignature(
      body.meetingNumber,
      body.role || 0,
    );
  }

  @Get('recordings/:meetingId')
  async getCloudRecordings(@Param('meetingId') meetingId: string) {
    return this.zoomService.getCloudRecordings(meetingId);
  }

  @Post('ai-summary/:meetingId')
  async generateAiSummary(@Param('meetingId') meetingId: string) {
    return this.zoomService.generateAiPostClassSummary(meetingId);
  }

  @Post('test-connection')
  async testConnection() {
    return this.zoomAuthService.testConnection();
  }
}
