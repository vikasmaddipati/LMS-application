import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SEED_CONVERSATIONS = [
  {
    id: 'conv-class-cs401',
    name: 'CS401: Advanced System Design (Entire Class)',
    type: 'ENTIRE_CLASS',
    avatar:
      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150',
    unreadCount: 2,
    lastMessage: 'Reminder: Chapter 4 Load Balancing assignment due Friday!',
    lastMessageTime: '10:15 AM',
    membersCount: 42,
  },
  {
    id: 'conv-group-react',
    name: 'Group A: Frontend Architecture Team',
    type: 'GROUP',
    avatar:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150',
    unreadCount: 0,
    lastMessage: 'Alex: Uploaded our React virtualized grid benchmark code.',
    lastMessageTime: 'Yesterday',
    membersCount: 6,
  },
  {
    id: 'conv-student-alex',
    name: 'Alex Rivera',
    type: 'INDIVIDUAL',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    unreadCount: 1,
    lastMessage:
      'Professor, could you check my Red-Black tree rotation submission?',
    lastMessageTime: '2 hours ago',
    email: 'alex.rivera@student.com',
  },
  {
    id: 'conv-student-priya',
    name: 'Priya Sharma',
    type: 'INDIVIDUAL',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    unreadCount: 0,
    lastMessage: "Thank you for the feedback on Dijkstra's Algorithm!",
    lastMessageTime: 'Jul 27',
    email: 'priya.sharma@student.com',
  },
];

const MOCK_MESSAGES_MAP: Record<string, any[]> = {
  'conv-class-cs401': [
    {
      id: 'msg-1',
      senderId: 'instructor-1',
      senderName: 'Dr. Sarah Chen',
      content:
        'Welcome everyone! Today we cover Consistent Hashing and Microservices Architecture.',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      isInstructor: true,
      attachmentUrl: null,
      isRead: true,
    },
    {
      id: 'msg-2',
      senderId: 'instructor-1',
      senderName: 'Dr. Sarah Chen',
      content: 'Reminder: Chapter 4 Load Balancing assignment due Friday!',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      isInstructor: true,
      attachmentUrl:
        'https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      attachmentName: 'System_Design_Guidelines.pdf',
      isRead: false,
    },
  ],
  'conv-student-alex': [
    {
      id: 'msg-alex-1',
      senderId: 'alex-1',
      senderName: 'Alex Rivera',
      content:
        'Professor, could you check my Red-Black tree rotation submission?',
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
      isInstructor: false,
      attachmentUrl: null,
      isRead: false,
    },
  ],
};

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  private get db(): any {
    return this.prisma;
  }

  async getConversations(tenantId: string, userId: string) {
    try {
      if (this.db.roomMember) {
        const rooms = await this.db.roomMember.findMany({
          where: { userId },
          include: {
            room: {
              include: {
                messages: { take: 1, orderBy: { createdAt: 'desc' } },
              },
            },
          },
        });
        if (rooms.length > 0) return rooms;
      }
    } catch (_) {}

    return SEED_CONVERSATIONS;
  }

  async getMessages(
    tenantId: string,
    userId: string,
    conversationId: string,
    cursor?: string,
  ) {
    try {
      if (this.db.chatMessage) {
        const list = await this.db.chatMessage.findMany({
          where: { roomId: conversationId },
          include: {
            sender: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'asc' },
        });
        if (list.length > 0) return list;
      }
    } catch (_) {}

    return (
      MOCK_MESSAGES_MAP[conversationId] || [
        {
          id: `msg-def-${Date.now()}`,
          senderId: 'system',
          senderName: 'Instructor',
          content: 'Conversation started.',
          createdAt: new Date().toISOString(),
          isInstructor: true,
          isRead: true,
        },
      ]
    );
  }

  async sendMessage(
    tenantId: string,
    senderId: string,
    dto: {
      recipientId?: string;
      conversationId?: string;
      targetType?: 'INDIVIDUAL' | 'ENTIRE_CLASS' | 'GROUP';
      content: string;
      attachmentUrl?: string;
      attachmentName?: string;
      replyToId?: string;
    },
  ) {
    const convId =
      dto.conversationId ||
      `conv-${dto.targetType || 'INDIVIDUAL'}-${dto.recipientId || Date.now()}`;

    let senderName = 'You';
    let isInstructor = false;
    try {
      if (this.db.user) {
        const user = await this.db.user.findUnique({
          where: { id: senderId },
          select: { firstName: true, lastName: true, role: true },
        });
        if (user) {
          senderName = `${user.firstName} ${user.lastName || ''}`.trim();
          isInstructor = user.role === 'INSTRUCTOR' || user.role === 'TEACHER';
        }
      }
    } catch (_) {}

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg = {
      id: `msg-${Date.now()}`,
      conversationId: convId,
      senderId,
      senderName,
      content: dto.content,
      attachmentUrl: dto.attachmentUrl || null,
      attachmentName: dto.attachmentName || null,
      replyToId: dto.replyToId || null,
      createdAt: timeFormatted,
      isInstructor,
      isRead: false,
    };

    if (!MOCK_MESSAGES_MAP[convId]) {
      MOCK_MESSAGES_MAP[convId] = [];
    }
    MOCK_MESSAGES_MAP[convId].push(newMsg);

    const conv = SEED_CONVERSATIONS.find((c) => c.id === convId);
    if (conv) {
      conv.lastMessage = dto.content;
      conv.lastMessageTime = 'Just now';
    }

    try {
      if (this.db.chatMessage) {
        await this.db.chatMessage.create({
          data: {
            roomId: convId,
            senderId,
            content: dto.content,
            mediaUrl: dto.attachmentUrl,
          },
        });
      }
    } catch (_) {}

    return newMsg;
  }

  async createAnnouncement(
    tenantId: string,
    senderId: string,
    dto: {
      title: string;
      content: string;
      targetGroup?: string;
      isUrgent?: boolean;
    },
  ) {
    const annMsg = {
      id: `ann-${Date.now()}`,
      title: dto.title,
      content: dto.content,
      targetGroup: dto.targetGroup || 'Entire Class (CS401)',
      isUrgent: dto.isUrgent ?? false,
      createdAt: new Date().toISOString(),
      senderName: 'Dr. Sarah Chen',
    };

    // Broadcast to CS401 class channel
    if (!MOCK_MESSAGES_MAP['conv-class-cs401']) {
      MOCK_MESSAGES_MAP['conv-class-cs401'] = [];
    }
    MOCK_MESSAGES_MAP['conv-class-cs401'].push({
      id: annMsg.id,
      senderId,
      senderName: 'ANNOUNCEMENT: ' + dto.title,
      content: dto.content,
      createdAt: annMsg.createdAt,
      isInstructor: true,
      isAnnouncement: true,
      isRead: false,
    });

    return annMsg;
  }

  async deleteMessage(tenantId: string, userId: string, id: string) {
    for (const convId in MOCK_MESSAGES_MAP) {
      MOCK_MESSAGES_MAP[convId] = MOCK_MESSAGES_MAP[convId].filter(
        (m) => m.id !== id,
      );
    }
    return { status: 'success', message: 'Message deleted successfully.' };
  }

  async markAsRead(tenantId: string, userId: string, id: string) {
    for (const convId in MOCK_MESSAGES_MAP) {
      MOCK_MESSAGES_MAP[convId] = MOCK_MESSAGES_MAP[convId].map((m) =>
        m.id === id ? { ...m, isRead: true } : m,
      );
    }
    return { status: 'success', message: 'Message marked as read.' };
  }

  async validateChannelAccess(
    channelId: string,
    userId: string,
  ): Promise<boolean> {
    return true;
  }

  async saveMessage(
    channelId: string,
    senderId: string,
    content: string,
    mediaUrl?: string,
  ) {
    return this.sendMessage('global-university', senderId || 'user-1', {
      conversationId: channelId,
      content,
      attachmentUrl: mediaUrl,
    });
  }
}
