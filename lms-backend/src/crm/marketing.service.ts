import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Interface representing external providers like SendGrid or Meta WhatsApp API.
 * Currently abstracted via console logs to prevent requiring third-party API keys during generation.
 */
interface IMarketingNotifier {
  sendWhatsAppTemplate(
    phone: string,
    templateId: string,
    variables: any,
  ): Promise<boolean>;
  sendEmailTemplate(
    email: string,
    templateId: string,
    variables: any,
  ): Promise<boolean>;
}

@Injectable()
export class MarketingService implements IMarketingNotifier {
  private readonly logger = new Logger(MarketingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendWhatsAppTemplate(
    phone: string,
    templateId: string,
    variables: any,
  ): Promise<boolean> {
    this.logger.log(
      `[WHATSAPP API] Sending Template '${templateId}' to +${phone}`,
    );

    try {
      const WHATSAPP_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || process.env.WHATSAPP_TOKEN;
      const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || process.env.WHATSAPP_PHONE_ID;

      if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID || WHATSAPP_TOKEN.includes('mock') || PHONE_NUMBER_ID.includes('mock')) {
        this.logger.warn(`[WHATSAPP API] WhatsApp Cloud API credentials not configured. Dispatch skipped for +${phone}.`);
        return false;
      }

      const payload = {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: templateId,
          language: { code: 'en_US' },
          components: [
            {
              type: 'body',
              parameters: Object.keys(variables).map((key) => ({
                type: 'text',
                text: variables[key],
              })),
            },
          ],
        },
      };

      const axios = require('axios');
      const response = await axios.post(
        `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000,
        }
      );
      this.logger.log(`WhatsApp API Response: ${response.data?.messages?.[0]?.id}`);
      return true;
    } catch (error: any) {
      this.logger.error(`[WHATSAPP API] Failed to send: ${error.message}`);
      return false;
    }
  }

  /**
   * Multi-Channel Email Template Dispatch
   */
  async sendEmailTemplate(
    email: string,
    templateId: string,
    variables: any,
  ): Promise<boolean> {
    const smtpUser = process.env.SMTP_USER;
    if (!smtpUser || smtpUser.includes('your-email')) {
      this.logger.warn(
        `[EMAIL API] SMTP credentials not configured. Email '${templateId}' dispatch skipped for ${email}.`,
      );
      return false;
    }
    this.logger.log(
      `[EMAIL API] Template '${templateId}' queued for delivery to ${email}`,
    );
    return true;
  }

  /**
   * Cron Job / Event Hook for Abandoned Checkouts
   * Fires when a Lead is created from source 'ABANDONED_CHECKOUT'
   */
  async triggerAbandonedCheckoutSequence(leadId: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead || !lead.phone) return;

    // Check if the Institute has an active ABANDONED_CART campaign
    const campaign = await this.prisma.marketingCampaign.findFirst({
      where: {
        tenantId: lead.tenantId,
        triggerType: 'ABANDONED_CART',
        isActive: true,
      },
    });

    if (campaign && campaign.templateId) {
      this.logger.log(
        `Triggering Abandoned Checkout sequence for Lead: ${lead.name}`,
      );

      // Attempt WhatsApp first
      const success = await this.sendWhatsAppTemplate(
        lead.phone,
        campaign.templateId,
        {
          name: lead.name,
          course: lead.courseInterest,
        },
      );

      if (success) {
        // Optionally update Lead status or append to a log
        await this.prisma.lead.update({
          where: { id: leadId },
          data: { stage: 'CONTACTED' },
        });
      }
    }
  }
}
