import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Interface representing external providers like SendGrid or Meta WhatsApp API.
 * Currently abstracted via console logs to prevent requiring third-party API keys during generation.
 */
interface IMarketingNotifier {
  sendWhatsAppTemplate(phone: string, templateId: string, variables: any): Promise<boolean>;
  sendEmailTemplate(email: string, templateId: string, variables: any): Promise<boolean>;
}

@Injectable()
export class MarketingService implements IMarketingNotifier {
  private readonly logger = new Logger(MarketingService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendWhatsAppTemplate(phone: string, templateId: string, variables: any): Promise<boolean> {
    this.logger.log(`[WHATSAPP API] Sending Template '${templateId}' to +${phone}`);
    
    try {
      // Assuming env vars are present in production:
      const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || 'mock_token';
      const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_ID || 'mock_id';
      
      const payload = {
        messaging_product: "whatsapp",
        to: phone,
        type: "template",
        template: {
          name: templateId,
          language: { code: "en_US" },
          components: [
            {
              type: "body",
              parameters: Object.keys(variables).map(key => ({
                type: "text",
                text: variables[key]
              }))
            }
          ]
        }
      };

      /*
      // In production, execute the Axios call:
      const axios = require('axios');
      const response = await axios.post(
        `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`,
        payload,
        {
          headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );
      this.logger.log(`WhatsApp API Response: ${response.data?.messages?.[0]?.id}`);
      */
      
      this.logger.debug(`[WHATSAPP API] Built Payload: ${JSON.stringify(payload)}`);
      return true; 
    } catch (error) {
      this.logger.error(`[WHATSAPP API] Failed to send: ${error.message}`);
      return false;
    }
  }

  /**
   * Mock SMTP / SendGrid Trigger
   */
  async sendEmailTemplate(email: string, templateId: string, variables: any): Promise<boolean> {
    this.logger.log(`[MOCK SMTP API] Sending Template '${templateId}' to ${email}`);
    this.logger.debug(`[MOCK SMTP API] Variables: ${JSON.stringify(variables)}`);
    // Example: sgMail.send({ to: email, from: 'admin@institute.com', templateId })
    return true; // Simulate success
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
      where: { tenantId: lead.tenantId, triggerType: 'ABANDONED_CART', isActive: true },
    });

    if (campaign && campaign.templateId) {
      this.logger.log(`Triggering Abandoned Checkout sequence for Lead: ${lead.name}`);
      
      // Attempt WhatsApp first
      const success = await this.sendWhatsAppTemplate(lead.phone, campaign.templateId, {
        name: lead.name,
        course: lead.courseInterest,
      });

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
