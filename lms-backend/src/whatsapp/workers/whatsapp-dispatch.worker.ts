import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { WhatsAppCloudService } from '../whatsapp-cloud.service';

@Injectable()
export class WhatsappDispatchWorker {
  private readonly logger = new Logger(WhatsappDispatchWorker.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsAppCloudService: WhatsAppCloudService,
  ) {}

  /**
   * BullMQ worker process method
   */
  async processDispatchJob(job: { data: { campaignId: string } }) {
    const { campaignId } = job.data;

    // 1. Fetch Campaign
    const campaign = await this.prisma.extended.whatsappCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      this.logger.warn(`Campaign ${campaignId} not found in database.`);
      return;
    }

    this.logger.log(
      `Processing WhatsApp campaign ${campaign.templateName} (id: ${campaignId})...`,
    );

    // 2. Query target recipients
    const users = await this.prisma.extended.user.findMany({
      where: {
        phoneNumber: { not: null },
      },
      take: 50,
      select: { id: true, phoneNumber: true, name: true },
    });

    if (users.length === 0) {
      this.logger.warn(`No phone number recipients found for campaign ${campaignId}.`);
      await this.prisma.extended.whatsappCampaign.update({
        where: { id: campaignId },
        data: { status: 'COMPLETED' },
      });
      return;
    }

    // 3. Dispatch using WhatsApp Cloud API
    if (this.whatsAppCloudService.isConfigured()) {
      let sentCount = 0;
      let failedCount = 0;

      for (const user of users) {
        if (!user.phoneNumber) continue;
        try {
          await this.whatsAppCloudService.sendTemplateMessage(
            user.phoneNumber,
            campaign.templateName,
            'en_US',
            [{ type: 'text', text: user.name || 'Student' }],
          );
          sentCount++;
        } catch (err: any) {
          this.logger.error(`Failed to dispatch to ${user.phoneNumber}: ${err.message}`);
          failedCount++;
        }
      }

      this.logger.log(`Campaign ${campaignId} finished dispatch: ${sentCount} sent, ${failedCount} failed.`);
    } else {
      this.logger.warn(
        `WhatsApp Cloud API is not configured; live transmission skipped for campaign ${campaign.templateName}.`,
      );
    }

    // 4. Update status
    await this.prisma.extended.whatsappCampaign.update({
      where: { id: campaignId },
      data: { status: 'COMPLETED' },
    });
  }
}
