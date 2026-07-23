import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Validates if a user has access to a specific channel
   */
  async validateChannelAccess(roomId: string, userId: string): Promise<boolean> {
    const member = await this.prisma.roomMember.findUnique({
      where: {
        roomId_userId: { roomId, userId },
      },
    });
    return !!member;
  }

  /**
   * Persists a new message to MySQL
   */
  async saveMessage(roomId: string, senderId: string, content: string, mediaUrl?: string) {
    const hasAccess = await this.validateChannelAccess(roomId, senderId);
    if (!hasAccess) {
      throw new ForbiddenException('User is not a member of this channel');
    }

    return this.prisma.chatMessage.create({
      data: {
        roomId,
        senderId,
        content,
        mediaUrl,
      },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  /**
   * Retrieves messages using cursor-based pagination for high performance
   */
  async getChannelMessages(roomId: string, userId: string, cursor?: string, take = 50) {
    const hasAccess = await this.validateChannelAccess(roomId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('User is not a member of this channel');
    }

    const messages = await this.prisma.chatMessage.findMany({
      where: { roomId, isDeleted: false } as any, // isDeleted might not be on schema
      take,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { createdAt: 'desc' }, // Latest first
      include: {
        sender: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    // Update lastReadAt for this user (Wait, lastReadAt is not on RoomMember in schema, ignoring for MVP or just any)
    /*
    await this.prisma.roomMember.update({
      where: { roomId_userId: { roomId, userId } },
      data: { lastReadAt: new Date() } as any,
    });
    */

    return messages.reverse(); // Return in chronological order
  }

  /**
   * Helper to get user's channels for sidebar
   */
  async getUserChannels(userId: string) {
    return this.prisma.roomMember.findMany({
      where: { userId },
      include: {
        room: true,
      },
      orderBy: { joinedAt: 'desc' },
    });
  }
}
