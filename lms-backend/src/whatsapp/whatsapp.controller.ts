import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Headers,
  UseGuards,
  HttpStatus,
  HttpCode,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { WhatsAppCloudService } from './whatsapp-cloud.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/whatsapp')
export class WhatsappController {
  private readonly logger = new Logger(WhatsappController.name);

  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly whatsappCloudService: WhatsAppCloudService,
  ) {}

  @Post('campaigns/dispatch')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async dispatchCampaign(@Body() dto: any) {
    return this.whatsappService.dispatchCampaign(dto);
  }

  @Post('send-template')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR')
  async sendTemplate(@Body() body: { phone: string; template: string; language?: string; parameters?: any[] }) {
    return this.whatsappCloudService.sendTemplateMessage(
      body.phone,
      body.template,
      body.language || 'en_US',
      body.parameters || [],
    );
  }

  /**
   * Meta Webhook verification GET endpoint for Meta Developer Portal setup.
   */
  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const verified = this.whatsappCloudService.verifyWebhookChallenge(mode, token, challenge);
    if (!verified) {
      throw new UnauthorizedException('Webhook verification failed: Invalid verify token');
    }
    return verified;
  }

  /**
   * Meta Webhook POST endpoint receiving message delivery status updates (sent, delivered, read, failed).
   */
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Headers('x-hub-signature-256') signature: string,
    @Body() payload: any,
  ) {
    // Validate HMAC signature if header provided
    if (signature) {
      const isValid = this.whatsappCloudService.validateWebhookSignature(
        signature,
        JSON.stringify(payload),
      );
      if (!isValid) {
        this.logger.warn('Rejected unauthenticated WhatsApp webhook payload');
        throw new UnauthorizedException('Invalid webhook signature');
      }
    }

    // Process incoming statuses
    const entries = payload?.entry || [];
    for (const entry of entries) {
      const changes = entry?.changes || [];
      for (const change of changes) {
        const statuses = change?.value?.statuses || [];
        for (const statusObj of statuses) {
          const messageId = statusObj.id;
          const status = statusObj.status; // 'sent' | 'delivered' | 'read' | 'failed'
          this.logger.log(`WhatsApp message ${messageId} updated to status: ${status}`);
        }
      }
    }

    return { success: true };
  }
}
