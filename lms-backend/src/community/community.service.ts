import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunityService {
  private readonly logger = new Logger(CommunityService.name);

  constructor(private readonly prisma: PrismaService) {}

  // 1. COMMUNITY HOME AGGREGATOR
  async getCommunityHome(tenantId: string, userId: string) {
    const tenant = tenantId || 'default';

    const [studyGroups, audioSpaces, debateRooms, recentMessages] =
      await Promise.all([
        this.prisma.studyGroup.findMany({
          where: { tenantId: tenant },
          take: 10,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.liveAudioSpace.findMany({
          where: { tenantId: tenant, isLive: true },
          take: 5,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.debateRoom.findMany({
          where: { tenantId: tenant, status: 'LIVE' },
          take: 5,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.communityMessage.findMany({
          where: { receiverId: userId },
          take: 10,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    // Query real tenant peers for recommended connections
    const peerUsers = await this.prisma.user.findMany({
      where: {
        tenantId: tenant,
        id: { not: userId },
        deletedAt: null,
      },
      take: 6,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        avatarUrl: true,
      },
    });

    const recommendedConnections = peerUsers.map((u) => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName || ''}`.trim() || 'Peer Student',
      email: u.email,
      course: 'Enrolled Peer',
      level: 1,
      avatar:
        u.avatarUrl ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      mutualConnections: 0,
    }));

    // Real leaderboard from tenant students with gamification
    const topGamers = await this.prisma.userGamification.findMany({
      where: { tenantId: tenant },
      orderBy: { xp: 'desc' },
      take: 5,
    });

    let leaderboard: any[] = [];
    if (topGamers.length > 0) {
      const uIds = topGamers.map((g) => g.userId);
      const gamerUsers = await this.prisma.user.findMany({
        where: { id: { in: uIds } },
        select: { id: true, firstName: true, lastName: true },
      });
      const uMap = new Map(gamerUsers.map((u) => [u.id, u]));

      leaderboard = topGamers.map((g, idx) => {
        const u = uMap.get(g.userId);
        return {
          rank: idx + 1,
          name: u ? `${u.firstName} ${u.lastName || ''}`.trim() : 'Student Scholar',
          xp: g.xp,
          level: g.level,
          badge: g.rankTitle || 'Active Contributor',
        };
      });
    } else {
      const topStudents = await this.prisma.user.findMany({
        where: { tenantId: tenant, role: 'STUDENT', deletedAt: null },
        take: 5,
        orderBy: { createdAt: 'asc' },
        select: { id: true, firstName: true, lastName: true },
      });

      leaderboard = topStudents.map((u, idx) => ({
        rank: idx + 1,
        name: `${u.firstName} ${u.lastName || ''}`.trim() || 'Student Scholar',
        xp: 0,
        level: 1,
        badge: 'Novice Scholar',
      }));
    }

    return {
      recommendedConnections,
      studyGroups,
      audioSpaces,
      debateRooms,
      recentMessages,
      leaderboard,
    };
  }

  // 2. GLOBAL SEARCH & PROFILES
  async searchStudents(tenantId: string, query: string) {
    const users = await this.prisma.user.findMany({
      where: {
        tenantId: tenantId || 'default',
        deletedAt: null,
        OR: [
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { email: { contains: query } },
        ],
      },
      take: 20,
    });
    return users.map((u: any) => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName || ''}`.trim(),
      email: u.email,
      role: u.role,
      avatar:
        u.avatarUrl ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    }));
  }

  async getStudentProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true },
    });
    if (!user) throw new NotFoundException('Student profile not found.');

    const connectionsCount = await this.prisma.studentConnection.count({
      where: {
        OR: [{ userAId: userId }, { userBId: userId }],
        status: 'CONNECTED',
      },
    });

    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName || ''}`.trim(),
      email: user.email,
      role: user.role,
      bio: user.studentProfile?.bio || 'Active learner in this institution.',
      grade: user.studentProfile?.gradeClass || 'Student',
      streakDays: 14,
      level: 4,
      xp: 1250,
      badge: 'Scholar III',
      connectionsCount,
    };
  }

  // 3. CONNECTION WORKFLOW
  async sendConnectionRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot connect with yourself.');
    }

    const receiver = await this.prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      throw new NotFoundException('Target recipient user not found.');
    }

    const existingConn = await this.prisma.studentConnection.findFirst({
      where: {
        OR: [
          { userAId: senderId, userBId: receiverId },
          { userAId: receiverId, userBId: senderId },
        ],
      },
    });
    if (existingConn) {
      throw new BadRequestException('Already connected with this user.');
    }

    const existingReq = await this.prisma.studentConnectionRequest.findFirst({
      where: {
        senderId,
        receiverId,
        status: 'PENDING',
      },
    });
    if (existingReq) {
      return existingReq;
    }

    return this.prisma.studentConnectionRequest.create({
      data: { senderId, receiverId, status: 'PENDING' },
    });
  }

  async acceptConnectionRequest(requestId: string, currentUserId: string) {
    const req = await this.prisma.studentConnectionRequest.findUnique({
      where: { id: requestId },
    });
    if (!req) {
      throw new NotFoundException('Connection request not found.');
    }

    if (req.receiverId !== currentUserId) {
      throw new ForbiddenException('Only the recipient can accept this connection request.');
    }

    await this.prisma.studentConnectionRequest.update({
      where: { id: requestId },
      data: { status: 'ACCEPTED' },
    });

    const connection = await this.prisma.studentConnection.create({
      data: {
        userAId: req.senderId,
        userBId: req.receiverId,
        status: 'CONNECTED',
      },
    });

    return { status: 'success', message: 'Connection request accepted.', connection };
  }

  async getConnections(userId: string) {
    const connections = await this.prisma.studentConnection.findMany({
      where: {
        OR: [{ userAId: userId }, { userBId: userId }],
        status: 'CONNECTED',
      },
    });

    const peerIds = connections.map((c) =>
      c.userAId === userId ? c.userBId : c.userAId,
    );

    const peers = await this.prisma.user.findMany({
      where: { id: { in: peerIds } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        avatarUrl: true,
      },
    });

    return peers.map((p) => ({
      id: p.id,
      name: `${p.firstName} ${p.lastName || ''}`.trim(),
      email: p.email,
      avatar: p.avatarUrl,
    }));
  }

  async getConnectionRequests(userId: string) {
    return this.prisma.studentConnectionRequest.findMany({
      where: { receiverId: userId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });
  }

  // 4. PERSISTENT DIRECT & GROUP MESSAGING
  async sendDirectMessage(
    senderId: string,
    receiverId: string,
    content: string,
    attachmentUrl?: string,
  ) {
    if (!content || !content.trim()) {
      throw new BadRequestException('Message content cannot be empty.');
    }

    const toxicKeywords = ['hate', 'abuse', 'spam', 'scam'];
    const isToxic = toxicKeywords.some((k) =>
      content.toLowerCase().includes(k),
    );

    return this.prisma.communityMessage.create({
      data: {
        senderId,
        receiverId,
        content: content.trim(),
        attachmentUrl,
        isAiFlagged: isToxic,
      },
    });
  }

  async getDirectMessages(userAId: string, userBId: string) {
    return this.prisma.communityMessage.findMany({
      where: {
        OR: [
          { senderId: userAId, receiverId: userBId },
          { senderId: userBId, receiverId: userAId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 5. STUDY GROUPS
  async createStudyGroup(
    tenantId: string,
    creatorId: string,
    title: string,
    description: string,
    category: string,
  ) {
    if (!title || !title.trim()) {
      throw new BadRequestException('Group title is required.');
    }

    const group = await this.prisma.studyGroup.create({
      data: {
        tenantId: tenantId || 'default',
        creatorId,
        title: title.trim(),
        description: description || '',
        category: category || 'General',
        memberCount: 1,
      },
    });

    await this.prisma.studyGroupMember.create({
      data: { groupId: group.id, userId: creatorId, role: 'ADMIN' },
    });

    return group;
  }

  async getStudyGroups(tenantId: string) {
    return this.prisma.studyGroup.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async joinStudyGroup(groupId: string, userId: string) {
    const group = await this.prisma.studyGroup.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Study group not found.');

    const existingMember = await this.prisma.studyGroupMember.findFirst({
      where: { groupId, userId },
    });
    if (existingMember) {
      return group;
    }

    await this.prisma.studyGroupMember.create({
      data: { groupId, userId, role: 'MEMBER' },
    });

    return this.prisma.studyGroup.update({
      where: { id: groupId },
      data: { memberCount: { increment: 1 } },
    });
  }

  async getGroupMembers(groupId: string) {
    return this.prisma.studyGroupMember.findMany({
      where: { groupId },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async sendGroupMessage(
    senderId: string,
    groupId: string,
    content: string,
    attachmentUrl?: string,
  ) {
    if (!content || !content.trim()) {
      throw new BadRequestException('Message content cannot be empty.');
    }

    const group = await this.prisma.studyGroup.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Study group not found.');

    // Check membership authorization
    const member = await this.prisma.studyGroupMember.findFirst({
      where: { groupId, userId: senderId },
    });
    if (!member) {
      throw new ForbiddenException('You must be a member of this study group to post messages.');
    }

    const toxicKeywords = ['hate', 'abuse', 'spam', 'scam'];
    const isToxic = toxicKeywords.some((k) =>
      content.toLowerCase().includes(k),
    );

    return this.prisma.communityMessage.create({
      data: {
        senderId,
        groupId,
        content: content.trim(),
        attachmentUrl,
        isAiFlagged: isToxic,
      },
    });
  }

  async getGroupMessages(groupId: string, userId: string) {
    const member = await this.prisma.studyGroupMember.findFirst({
      where: { groupId, userId },
    });
    if (!member) {
      throw new ForbiddenException('You must be a member of this group to view messages.');
    }

    return this.prisma.communityMessage.findMany({
      where: { groupId },
      orderBy: { createdAt: 'asc' },
    });
  }

  // 6. GENERAL SAVE MESSAGE HELPER (For WebSocket Gateway)
  async saveMessage(
    tenantId: string,
    senderId: string,
    targetId: string,
    content: string,
    isGroup = false,
  ) {
    if (isGroup) {
      return this.sendGroupMessage(senderId, targetId, content);
    }
    return this.sendDirectMessage(senderId, targetId, content);
  }

  // 7. LIVE AUDIO SPACES (TWITTER SPACES)
  async createLiveAudioSpace(
    tenantId: string,
    hostId: string,
    title: string,
    hostName: string,
  ) {
    return this.prisma.liveAudioSpace.create({
      data: {
        tenantId: tenantId || 'default',
        title,
        hostId,
        hostName,
        listenerCount: 1,
        isLive: true,
        speakers: [hostName],
      },
    });
  }

  async joinAudioSpace(spaceId: string) {
    return this.prisma.liveAudioSpace.update({
      where: { id: spaceId },
      data: { listenerCount: { increment: 1 } },
    });
  }

  // 8. DEBATE ROOMS
  async createDebateRoom(
    tenantId: string,
    topic: string,
    proSpeakerName: string,
    conSpeakerName: string,
  ) {
    return this.prisma.debateRoom.create({
      data: {
        tenantId: tenantId || 'default',
        topic,
        proSpeakerName,
        conSpeakerName,
        status: 'LIVE',
      },
    });
  }

  async voteDebate(debateId: string, side: 'PRO' | 'CON') {
    return this.prisma.debateRoom.update({
      where: { id: debateId },
      data:
        side === 'PRO'
          ? { proVotes: { increment: 1 } }
          : { conVotes: { increment: 1 } },
    });
  }
}
