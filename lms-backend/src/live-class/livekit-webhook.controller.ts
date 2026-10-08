import {
  Controller,
  Post,
  Body,
  Headers,
  Logger,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AttendanceService } from '../attendance/attendance.service';
import { LivePresenceService } from './live-presence.service';
import { LiveClassService } from './live-class.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('LiveKit Server Webhooks')
@Controller('livekit/webhooks')
export class LiveKitWebhookController {
  private readonly logger = new Logger(LiveKitWebhookController.name);

  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly presenceService: LivePresenceService,
    private readonly liveClassService: LiveClassService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Receive LiveKit Server Webhook events (Participant joined/left, Room finished, Egress ended)',
  })
  async handleLiveKitWebhook(
    @Body() body: any,
    @Headers('authorization') authHeader?: string,
  ) {
    const event = body.event || body.type;
    const roomName =
      body.room?.name || body.room_name || body.egressInfo?.roomName;
    const participant = body.participant;

    this.logger.log(`Received LiveKit Webhook: ${event} for room ${roomName}`);

    switch (event) {
      case 'participant_joined':
        if (participant?.identity) {
          await this.attendanceService.recordStudentJoin(
            'default',
            participant.identity,
            roomName,
          );
          await this.presenceService.trackUserJoin(
            roomName,
            participant.identity,
            'STUDENT',
          );
        }
        break;

      case 'participant_left':
        if (participant?.identity) {
          await this.attendanceService.recordStudentLeave(
            'default',
            participant.identity,
            roomName,
          );
          await this.presenceService.trackUserLeave(
            roomName,
            participant.identity,
            'STUDENT',
          );
        }
        break;

      case 'room_finished':
        this.logger.log(
          `LiveKit room ${roomName} finished. Triggering automated session end.`,
        );
        await this.liveClassService.endLiveClassById(
          'default',
          'system',
          roomName,
        );
        break;

      case 'egress_ended':
        const fileUrl =
          body.egressInfo?.fileResults?.[0]?.filename ||
          body.egressInfo?.file?.location;
        if (fileUrl) {
          this.logger.log(
            `LiveKit Recording MP4 available for room ${roomName}: ${fileUrl}`,
          );
        }
        break;

      default:
        this.logger.log(`Unhandled LiveKit webhook event: ${event}`);
        break;
    }

    return { status: 'success', event, roomName };
  }
}
