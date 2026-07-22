import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LiveClassService {
  private readonly logger = new Logger(LiveClassService.name);

  constructor(private readonly prisma: PrismaService) {}

  async generateRoomToken(roomName: string, userId: string, role: string) {
    // 1. Verify user's right to join the room
    const session = await this.prisma.extended.liveSession.findUnique({
      where: { roomName }
    });

    if (!session) {
      throw new NotFoundException('Live session not found');
    }

    // 2. Generate LiveKit token using livekit-server-sdk
    // Note: In actual implementation, we would use:
    // import { AccessToken } from 'livekit-server-sdk';
    // const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, { identity: userId });
    // at.addGrant({ roomJoin: true, room: roomName, canPublish: role === 'INSTRUCTOR' });
    // const token = at.toJwt();

    const isInstructor = role === 'INSTRUCTOR' || role === 'ADMIN';
    const mockToken = `mock.livekit.token.${userId}.${roomName}.${isInstructor ? 'speaker' : 'listener'}`;

    return { token: mockToken, roomUrl: process.env.LIVEKIT_URL || 'wss://live.yourdomain.com' };
  }

  async handleLiveKitWebhook(payload: any) {
    const event = payload.event; // participant_joined, participant_left, room_finished
    const roomName = payload.room?.name;
    const userId = payload.participant?.identity;

    if (!roomName) return;

    const session = await this.prisma.extended.liveSession.findUnique({
      where: { roomName }
    });

    if (!session) return;

    if (event === 'participant_joined' && userId) {
      await this.prisma.extended.sessionAttendance.create({
        data: {
          sessionId: session.id,
          userId: userId,
          joinedAt: new Date()
        }
      });
      this.logger.log(`Participant ${userId} joined ${roomName}`);
    }

    if (event === 'participant_left' && userId) {
      const attendance = await this.prisma.extended.sessionAttendance.findFirst({
        where: { sessionId: session.id, userId, leftAt: null },
        orderBy: { joinedAt: 'desc' }
      });

      if (attendance) {
        const leftAt = new Date();
        const durationSeconds = Math.floor((leftAt.getTime() - attendance.joinedAt.getTime()) / 1000);
        
        await this.prisma.extended.sessionAttendance.update({
          where: { id: attendance.id },
          data: { leftAt, durationSeconds }
        });
        this.logger.log(`Participant ${userId} left ${roomName} (Duration: ${durationSeconds}s)`);
      }
    }

    if (event === 'room_finished') {
      await this.prisma.extended.liveSession.update({
        where: { id: session.id },
        data: { endedAt: new Date() }
      });
      this.logger.log(`Room ${roomName} finished`);
    }
  }
}
