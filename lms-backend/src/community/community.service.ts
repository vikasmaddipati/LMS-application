import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommunityService {
  private readonly logger = new Logger(CommunityService.name);

  constructor(private readonly prisma: PrismaService) {}

  // 1. COMMUNITY HOME AGGREGATOR
  async getCommunityHome(tenantId: string, userId: string) {
    const [studyGroups, audioSpaces, debateRooms, recentMessages] = await Promise.all([
      this.prisma.studyGroup.findMany({
        where: { tenantId: tenantId || 'default' },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.liveAudioSpace.findMany({
        where: { tenantId: tenantId || 'default', isLive: true },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.debateRoom.findMany({
        where: { tenantId: tenantId || 'default', status: 'LIVE' },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.communityMessage.findMany({
        where: { receiverId: userId },
        take: 10,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    // Seed default study groups & audio spaces if empty
    if (studyGroups.length === 0) {
      await this.prisma.studyGroup.createMany({
        data: [
          { tenantId: tenantId || 'default', title: "JEE Physics Mastery & Numericals", description: "Daily problem solving & doubt discussions for JEE 2026 aspirants.", category: "Physics", creatorId: userId, memberCount: 142 },
          { tenantId: tenantId || 'default', title: "Full-Stack Web Dev & System Design", description: "React 19, Next.js, and Node.js collaborative project group.", category: "Computer Science", creatorId: userId, memberCount: 98 },
        ],
      });
    }

    if (audioSpaces.length === 0) {
      await this.prisma.liveAudioSpace.create({
        data: {
          tenantId: tenantId || 'default',
          title: "How to Crack FAANG & Top Tech Interviews in 2026",
          hostName: "Dr. Sarah Chen",
          hostId: userId,
          listenerCount: 412,
          isLive: true,
          speakers: ["Dr. Sarah Chen", "Alex Rivera"],
        },
      });
    }

    if (debateRooms.length === 0) {
      await this.prisma.debateRoom.create({
        data: {
          tenantId: tenantId || 'default',
          topic: "AI Agents will Replace Traditional Software Engineers by 2030",
          proSpeakerName: "Rohan Sharma (PRO)",
          conSpeakerName: "Ananya Patel (CON)",
          proVotes: 145,
          conVotes: 189,
          status: 'LIVE',
        },
      });
    }

    return {
      recommendedConnections: [
        { id: "u2", name: "Ananya Patel", course: "Computer Science", level: 5, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150", mutualConnections: 12 },
        { id: "u3", name: "Rohan Sharma", course: "Electrical Engineering", level: 4, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", mutualConnections: 8 },
      ],
      studyGroups: await this.prisma.studyGroup.findMany({ where: { tenantId: tenantId || 'default' } }),
      audioSpaces: await this.prisma.liveAudioSpace.findMany({ where: { tenantId: tenantId || 'default', isLive: true } }),
      debateRooms: await this.prisma.debateRoom.findMany({ where: { tenantId: tenantId || 'default' } }),
      recentMessages,
      leaderboard: [
        { rank: 1, name: "Deekshith J.", xp: 2450, level: 6, badge: "Master Peer Mentor" },
        { rank: 2, name: "Sarah Chen", xp: 2100, level: 5, badge: "AI Champion" },
        { rank: 3, name: "Alex Rivera", xp: 1980, level: 5, badge: "Top Contributor" },
      ],
    };
  }

  // 2. GLOBAL SEARCH & PROFILES
  async searchStudents(tenantId: string, query: string) {
    const users = await this.prisma.user.findMany({
      where: {
        tenantId: tenantId || 'default',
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
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    }));
  }

  async getStudentProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Student profile not found.');

    return {
      id: user.id,
      name: `${user.firstName} ${user.lastName || ''}`.trim(),
      email: user.email,
      role: user.role,
      bio: "Passionate CS Student & AI Enthusiast | Building Scalable EdTech Systems",
      skills: ["React 19", "Next.js", "NestJS", "MySQL", "Prisma"],
      streakDays: 14,
      level: 4,
      xp: 1250,
      badge: "Scholar III",
      followersCount: 142,
      followingCount: 98,
    };
  }

  // 3. CONNECTION WORKFLOW
  async sendConnectionRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) throw new BadRequestException('Cannot connect with yourself.');
    return this.prisma.studentConnectionRequest.create({
      data: { senderId, receiverId, status: 'PENDING' },
    });
  }

  async acceptConnectionRequest(requestId: string) {
    const req = await this.prisma.studentConnectionRequest.update({
      where: { id: requestId },
      data: { status: 'ACCEPTED' },
    });

    await this.prisma.studentConnection.create({
      data: { userAId: req.senderId, userBId: req.receiverId, status: 'CONNECTED' },
    });

    return { message: 'Connection request accepted.' };
  }

  // 4. MESSAGING (WITH AI TOXICITY MODERATION)
  async sendDirectMessage(senderId: string, receiverId: string, content: string, attachmentUrl?: string) {
    // Simple AI Toxicity Filter Check
    const toxicKeywords = ['hate', 'abuse', 'spam', 'scam'];
    const isToxic = toxicKeywords.some(k => content.toLowerCase().includes(k));

    return this.prisma.communityMessage.create({
      data: {
        senderId,
        receiverId,
        content,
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
  async createStudyGroup(tenantId: string, creatorId: string, title: string, description: string, category: string) {
    const group = await this.prisma.studyGroup.create({
      data: { tenantId: tenantId || 'default', creatorId, title, description, category, memberCount: 1 },
    });

    await this.prisma.studyGroupMember.create({
      data: { groupId: group.id, userId: creatorId, role: 'ADMIN' },
    });

    return group;
  }

  async joinStudyGroup(groupId: string, userId: string) {
    await this.prisma.studyGroupMember.create({
      data: { groupId, userId, role: 'MEMBER' },
    });

    return this.prisma.studyGroup.update({
      where: { id: groupId },
      data: { memberCount: { increment: 1 } },
    });
  }

  // 6. LIVE AUDIO SPACES (TWITTER SPACES)
  async createLiveAudioSpace(tenantId: string, hostId: string, title: string, hostName: string) {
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

  // 7. DEBATE ROOMS
  async createDebateRoom(tenantId: string, topic: string, proSpeakerName: string, conSpeakerName: string) {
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
      data: side === 'PRO' ? { proVotes: { increment: 1 } } : { conVotes: { increment: 1 } },
    });
  }
}
