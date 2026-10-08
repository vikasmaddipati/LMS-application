import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { ZoomService } from './zoom.service';

@Controller('zoom/webhooks')
export class ZoomWebhookController {
  private readonly logger = new Logger(ZoomWebhookController.name);
  private webhookSecret: string;
  private readonly processedEvents = new Set<string>(); // In-memory idempotency cache

  constructor(
    private readonly zoomService: ZoomService,
    private readonly configService: ConfigService,
  ) {
    this.webhookSecret = this.configService.get<string>('ZOOM_WEBHOOK_SECRET_TOKEN') || '';
  }

  @Post()
  @HttpCode(200)
  async handleWebhook(
    @Body() body: any,
    @Headers('x-zm-signature') zmSignature: string,
    @Headers('x-zm-request-timestamp') zmTimestamp: string,
  ) {
    this.logger.log(`Received Zoom Webhook Event: ${body?.event}`);

    // 1. Zoom Webhook Endpoint URL Validation Challenge
    if (body?.event === 'endpoint.url_validation') {
      const plainToken = body.payload?.plainToken;
      const encryptedToken = crypto
        .createHmac('sha256', this.webhookSecret || 'ZOOM_WEBHOOK_SECRET_TOKEN_KEY')
        .update(plainToken)
        .digest('hex');

      this.logger.log('Successfully validated Zoom Webhook URL challenge!');
      return {
        plainToken,
        encryptedToken,
      };
    }

    // 2. Signature and Replay Attack Verification (v0=HMAC_SHA256(secret, `v0:${timestamp}:${body}`))
    if (this.webhookSecret && this.webhookSecret.length > 0 && zmSignature && zmTimestamp) {
      // Replay attack protection: Reject events older than 5 minutes
      const timestampMs = parseInt(zmTimestamp, 10) * 1000;
      if (Math.abs(Date.now() - timestampMs) > 300000) {
        this.logger.warn(`Rejected stale Zoom webhook event. Timestamp: ${zmTimestamp}`);
        throw new UnauthorizedException('Zoom webhook timestamp out of acceptable window');
      }

      const message = `v0:${zmTimestamp}:${JSON.stringify(body)}`;
      const expectedSignature = `v0=${crypto
        .createHmac('sha256', this.webhookSecret)
        .update(message)
        .digest('hex')}`;

      if (
        !crypto.timingSafeEqual(
          Buffer.from(zmSignature, 'utf-8'),
          Buffer.from(expectedSignature, 'utf-8'),
        )
      ) {
        this.logger.warn('Zoom webhook signature mismatch!');
        throw new UnauthorizedException('Invalid Zoom webhook signature');
      }
    }

    // 3. Idempotency Check
    const eventId = body?.event_ts ? `${body.event}_${body.event_ts}` : undefined;
    if (eventId) {
      if (this.processedEvents.has(eventId)) {
        this.logger.log(`Ignoring duplicate Zoom webhook event: ${eventId}`);
        return { status: 'already_processed', event: body?.event };
      }
      this.processedEvents.add(eventId);
      // Bound cache size
      if (this.processedEvents.size > 2000) {
        const first = this.processedEvents.values().next().value;
        if (first) this.processedEvents.delete(first);
      }
    }

    // 4. Handle Meeting Events
    switch (body?.event) {
      case 'meeting.started':
        this.logger.log(`Zoom Meeting Started: ${body.payload?.object?.id}`);
        break;

      case 'meeting.ended':
        this.logger.log(`Zoom Meeting Ended: ${body.payload?.object?.id}`);
        await this.zoomService.generateAiPostClassSummary(
          body.payload?.object?.id?.toString() || 'meeting',
        );
        break;

      case 'recording.completed':
        this.logger.log(
          `Zoom Cloud Recording Completed: ${body.payload?.object?.id}`,
        );
        await this.zoomService.generateAiPostClassSummary(
          body.payload?.object?.id?.toString() || 'meeting',
        );
        break;

      case 'participant.joined':
        this.logger.log(
          `Participant Joined Zoom Meeting: ${body.payload?.object?.participant?.user_name}`,
        );
        break;

      case 'participant.left':
        this.logger.log(
          `Participant Left Zoom Meeting: ${body.payload?.object?.participant?.user_name}`,
        );
        break;
    }

    return { status: 'success', event: body?.event };
  }
}
