import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LiveClassService {
  private readonly logger = new Logger(LiveClassService.name);

  constructor(private readonly prisma: PrismaService) {}

  // 1. LIVEKIT VIRTUAL CLASSROOM TOKEN
  async generateRoomToken(roomName: string, userId: string, role: string) {
    const isInstructor = role === 'INSTRUCTOR' || role === 'ADMIN';
    const mockToken = `livekit.jwt.token.${userId}.${roomName}.${isInstructor ? 'host' : 'participant'}`;

    return {
      token: mockToken,
      roomName,
      identity: userId,
      serverUrl: process.env.LIVEKIT_URL || 'wss://meet.livekit.cloud',
      isHost: isInstructor,
    };
  }

  // 2. LESSON NOTES & TIMESTAMPED BOOKMARKS
  async createLessonNote(userId: string, lessonId: string, timestamp: number, content: string) {
    return this.prisma.lessonNote.create({
      data: { userId, lessonId, timestamp, content },
    });
  }

  async getLessonNotes(userId: string, lessonId: string) {
    return this.prisma.lessonNote.findMany({
      where: { userId, lessonId },
      orderBy: { timestamp: 'asc' },
    });
  }

  // 3. LESSON TIMESTAMPED Q&A
  async createLessonQuestion(userId: string, lessonId: string, timestamp: number, question: string) {
    return this.prisma.lessonQuestion.create({
      data: { userId, lessonId, timestamp, question, isResolved: false },
    });
  }

  async getLessonQuestions(lessonId: string) {
    return this.prisma.lessonQuestion.findMany({
      where: { lessonId },
      orderBy: { timestamp: 'asc' },
    });
  }

  // 4. LIVE SESSIONS & AI MEETING SUMMARY
  async getLiveSessions(tenantId: string) {
    const sessions = await this.prisma.liveClassRoomSession.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { startTime: 'asc' },
    });

    if (sessions.length === 0) {
      await this.prisma.liveClassRoomSession.create({
        data: {
          tenantId: tenantId || 'default',
          title: "Advanced System Design & Microservices Live",
          instructor: "Dr. Sarah Chen",
          startTime: new Date(),
          roomName: "lms-room-12",
          isLive: true,
          aiSummary: "Key Discussion Points:\n1. Consistent Hashing algorithms\n2. Load Balancing Strategies\n3. Database Sharding & Partitioning.",
        },
      });
      return this.prisma.liveClassRoomSession.findMany({ where: { tenantId: tenantId || 'default' } });
    }

    return sessions;
  }

  async generateAiSessionSummary(sessionId: string) {
    const summary = `AI Session Summary:\n- Discussed Distributed Cache Architectures (Redis, Memcached).\n- Covered Raft Consensus Protocol & Paxos Consensus.\n- Action Item: Complete Assignment #4 by Friday.`;

    return this.prisma.liveClassRoomSession.update({
      where: { id: sessionId },
      data: { aiSummary: summary },
    });
  }

  // 5. WEBINAR SYSTEM (LIVE & SIMULATED EVERGREEN WEBINARS)
  async getWebinars(tenantId: string) {
    const webinars = await this.prisma.webinarSession.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { scheduledTime: 'asc' },
    });

    if (webinars.length === 0) {
      await this.prisma.webinarSession.createMany({
        data: [
          {
            tenantId: tenantId || 'default',
            title: "Cracking JEE 2026: 90-Day Master Strategy Webinar",
            isSimulated: true,
            videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
            scheduledTime: new Date(),
            ctaTitle: "Get JEE Crash Course at FLAT 40% OFF",
            ctaDiscount: 40.0,
          },
          {
            tenantId: tenantId || 'default',
            title: "Full-Stack AI Developer Career Roadmap 2026",
            isSimulated: false,
            videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
            scheduledTime: new Date(Date.now() + 86400000),
            ctaTitle: "Enroll in Full-Stack AI Bootcamp",
            ctaDiscount: 25.0,
          },
        ],
      });
      return this.prisma.webinarSession.findMany({ where: { tenantId: tenantId || 'default' } });
    }

    return webinars;
  }
}
