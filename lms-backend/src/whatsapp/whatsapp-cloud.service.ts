import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as crypto from 'crypto';

export interface WhatsAppMessageResult {
  messageId: string;
  status: 'SENT' | 'FAILED';
  recipient: string;
  timestamp: Date;
  rawResponse?: any;
}

export interface WhatsAppTemplateParameter {
  type: 'text' | 'currency' | 'date_time';
  text?: string;
  currency?: { fallback_value: string; code: string; amount_1000: number };
  date_time?: { fallback_value: string };
}

@Injectable()
export class WhatsAppCloudService {
  private readonly logger = new Logger(WhatsAppCloudService.name);
  private httpClient: AxiosInstance | null = null;
  private readonly phoneNumberId: string;
  private readonly accessToken: string;
  private readonly webhookVerifyToken: string;
  private readonly appSecret: string;
  private readonly apiVersion = 'v21.0';

  constructor(private readonly configService: ConfigService) {
    this.phoneNumberId = this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') || '';
    this.accessToken = this.configService.get<string>('WHATSAPP_ACCESS_TOKEN') || '';
    this.webhookVerifyToken = this.configService.get<string>('WHATSAPP_WEBHOOK_VERIFY_TOKEN') || '';
    this.appSecret = this.configService.get<string>('WHATSAPP_APP_SECRET') || '';

    if (
      this.phoneNumberId &&
      this.accessToken &&
      this.phoneNumberId !== 'mock_id' &&
      this.accessToken !== 'mock_token' &&
      this.accessToken.trim().length > 0
    ) {
      this.httpClient = axios.create({
        baseURL: `https://graph.facebook.com/${this.apiVersion}/${this.phoneNumberId}`,
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      });
      this.logger.log(`WhatsAppCloudService initialized for phone number ID: ${this.phoneNumberId}`);
    } else {
      this.logger.warn('WhatsApp Cloud API credentials not configured; live sending will report unconfigured.');
    }
  }

  isConfigured(): boolean {
    return this.httpClient !== null;
  }

  /**
   * Sends a pre-approved WhatsApp Cloud API template message.
   */
  async sendTemplateMessage(
    recipientPhone: string,
    templateName: string,
    languageCode: string = 'en_US',
    bodyParameters: WhatsAppTemplateParameter[] = [],
  ): Promise<WhatsAppMessageResult> {
    if (!this.isConfigured() || !this.httpClient) {
      throw new InternalServerErrorException(
        'WhatsApp Cloud API is not configured. WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are required.',
      );
    }

    const cleanPhone = recipientPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      throw new BadRequestException(`Invalid phone number: ${recipientPhone}`);
    }

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanPhone,
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components: bodyParameters.length > 0 ? [
          {
            type: 'body',
            parameters: bodyParameters,
          },
        ] : [],
      },
    };

    try {
      const response = await this.httpClient.post('/messages', payload);
      const messageId = response.data?.messages?.[0]?.id || `wa_msg_${Date.now()}`;

      this.logger.log(`Successfully dispatched WhatsApp template '${templateName}' to +${cleanPhone} (ID: ${messageId})`);

      return {
        messageId,
        status: 'SENT',
        recipient: cleanPhone,
        timestamp: new Date(),
        rawResponse: response.data,
      };
    } catch (error: any) {
      const errDetails = error.response?.data?.error?.message || error.message;
      this.logger.error(`Failed to send WhatsApp template to +${cleanPhone}: ${errDetails}`, error.stack);
      throw new InternalServerErrorException(`WhatsApp Cloud API error: ${errDetails}`);
    }
  }

  /**
   * Sends a standard session text message (only valid within 24hr user customer service window).
   */
  async sendTextMessage(
    recipientPhone: string,
    text: string,
  ): Promise<WhatsAppMessageResult> {
    if (!this.isConfigured() || !this.httpClient) {
      throw new InternalServerErrorException('WhatsApp Cloud API is not configured.');
    }

    const cleanPhone = recipientPhone.replace(/[^0-9]/g, '');
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: cleanPhone,
      type: 'text',
      text: { body: text },
    };

    try {
      const response = await this.httpClient.post('/messages', payload);
      const messageId = response.data?.messages?.[0]?.id || `wa_msg_${Date.now()}`;

      return {
        messageId,
        status: 'SENT',
        recipient: cleanPhone,
        timestamp: new Date(),
        rawResponse: response.data,
      };
    } catch (error: any) {
      const errDetails = error.response?.data?.error?.message || error.message;
      this.logger.error(`Failed to send WhatsApp text to +${cleanPhone}: ${errDetails}`);
      throw new InternalServerErrorException(`WhatsApp Cloud API error: ${errDetails}`);
    }
  }

  /**
   * Validates Meta webhook challenge for verification during initial setup.
   */
  verifyWebhookChallenge(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === this.webhookVerifyToken && this.webhookVerifyToken.length > 0) {
      this.logger.log('WhatsApp webhook verification challenge matched successfully.');
      return challenge;
    }
    this.logger.warn('WhatsApp webhook challenge verification failed: Token mismatch.');
    return null;
  }

  /**
   * Verifies the HMAC-SHA256 signature from Meta webhook headers (`x-hub-signature-256`).
   */
  validateWebhookSignature(signatureHeader: string, rawPayload: string | Buffer): boolean {
    if (!this.appSecret || this.appSecret.length === 0) {
      this.logger.warn('WHATSAPP_APP_SECRET is not configured; skipping HMAC verification in dev/sandbox.');
      return true;
    }

    if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
      return false;
    }

    const receivedSignature = signatureHeader.substring(7);
    const expectedSignature = crypto
      .createHmac('sha256', this.appSecret)
      .update(rawPayload)
      .digest('hex');

    const receivedBuf = Buffer.from(receivedSignature, 'utf-8');
    const expectedBuf = Buffer.from(expectedSignature, 'utf-8');

    if (receivedBuf.length !== expectedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(receivedBuf, expectedBuf);
  }
}
