import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunityService {
  private readonly logger = new Logger(CommunityService.name);

  constructor(private readonly prisma: PrismaService) {}

  async createChannel(tenantId: string, name: string, type: any, isPrivate: boolean, memberIds: string[]) {
    const channel = await this.prisma.extended.chatChannel.create({
      data: {
        tenantId,
        name,
        type,
        isPrivate,
        members: {
          create: memberIds.map(id => ({ userId: id }))
        }
      }
    });

    this.logger.log(`Created channel ${channel.id} of type ${type}`);
    return channel;
  }

  async getChannelMessages(channelId: string, limit: number = 50) {
    return this.prisma.extended.chatMessage.findMany({
      where: { channelId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        sender: {
          select: { id: true, email: true }
        }
      }
    });
  }
}
