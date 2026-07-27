import { Controller, Post, Body, Headers, HttpCode, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ZoomService } from './zoom.service';

@Controller('zoom/webhooks')
export class ZoomWebhookController {
  private readonly logger = new Logger(ZoomWebhookController.name);
  private webhookSecret = process.env.ZOOM_WEBHOOK_SECRET_TOKEN || 'ZOOM_WEBHOOK_SECRET_TOKEN_KEY';

  constructor(private readonly zoomService: ZoomService) {}

  @Post()
  @HttpCode(200)
  async handleWebhook(@Body() body: any, @Headers('x-zm-signature') zmSignature: string) {
    this.logger.log(`Received Zoom Webhook Event: ${body?.event}`);

    // 1. Zoom Webhook Endpoint URL Validation Challenge
    if (body?.event === 'endpoint.url_validation') {
      const plainToken = body.payload?.plainToken;
      const encryptedToken = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(plainToken)
        .digest('hex');

      this.logger.log('Successfully validated Zoom Webhook URL challenge!');
      return {
        plainToken,
        encryptedToken,
      };
    }

    // 2. Handle Meeting Events
    switch (body?.event) {
      case 'meeting.started':
        this.logger.log(`Zoom Meeting Started: ${body.payload?.object?.id}`);
        break;

      case 'meeting.ended':
        this.logger.log(`Zoom Meeting Ended: ${body.payload?.object?.id}`);
        await this.zoomService.generateAiPostClassSummary(body.payload?.object?.id?.toString() || 'meeting');
        break;

      case 'recording.completed':
        this.logger.log(`Zoom Cloud Recording Completed: ${body.payload?.object?.id}`);
        await this.zoomService.generateAiPostClassSummary(body.payload?.object?.id?.toString() || 'meeting');
        break;

      case 'participant.joined':
        this.logger.log(`Participant Joined Zoom Meeting: ${body.payload?.object?.participant?.user_name}`);
        break;

      case 'participant.left':
        this.logger.log(`Participant Left Zoom Meeting: ${body.payload?.object?.participant?.user_name}`);
        break;
    }

    return { status: 'success', event: body?.event };
  }
}
