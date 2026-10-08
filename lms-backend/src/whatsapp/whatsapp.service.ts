import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);

  constructor(private readonly prisma: PrismaService) {}

  async dispatchCampaign(dto: any) {
    const campaign = await this.prisma.extended.whatsappCampaign.create({
      data: {
        templateName: dto.templateName,
        recipientGroup: dto.recipientGroup,
        status: 'PROCESSING',
      },
    });

    // Queue to BullMQ
    this.triggerDispatchWorker(campaign.id);

    return campaign;
  }

  private triggerDispatchWorker(campaignId: string) {
    // BullMQ Queue.add('dispatch_campaign', { campaignId })
    this.logger.log(
      `[Queue] Triggered dispatch worker for campaign ${campaignId}`,
    );
  }
}
