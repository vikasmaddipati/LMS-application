import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class WhatsappDispatchWorker {
  private readonly logger = new Logger(WhatsappDispatchWorker.name);

  constructor(private prisma: PrismaService) {}

  /**
   * BullMQ worker process method
   */
  async processDispatchJob(job: { data: { campaignId: string } }) {
    const { campaignId } = job.data;
    
    // 1. Fetch Campaign
    const campaign = await this.prisma.extended.whatsappCampaign.findUnique({
      where: { id: campaignId }
    });

    if (!campaign) return;

    // 2. Fetch Recipients (e.g. all students in tenant)
    // 3. Execute Meta Graph API HTTP Requests
    // const url = `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`;
    
    this.logger.log(`Simulating sending WhatsApp messages for campaign ${campaign.templateName}...`);

    // 4. Update status
    await this.prisma.extended.whatsappCampaign.update({
      where: { id: campaignId },
      data: { status: 'COMPLETED' }
    });

    this.logger.log(`Campaign ${campaignId} completed.`);
  }
}
