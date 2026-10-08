import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../core/redis/redis.service';
import { LiveClassBroadcastGateway } from './live-class-broadcast.gateway';

@Injectable()
export class LivePresenceService {
  private readonly logger = new Logger(LivePresenceService.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly broadcastGateway: LiveClassBroadcastGateway,
  ) {}

  async trackUserJoin(roomName: string, userId: string, role: string) {
    const isTeacher = role === 'INSTRUCTOR' || role === 'ADMIN';
    const redisKey = `live-room:${roomName}`;

    try {
      const client = this.redisService.getClient();
      if (isTeacher) {
        await client.hset(redisKey, 'teacherState', 'LIVE');
      } else {
        await client.sadd(`${redisKey}:students`, userId);
      }

      await this.updateAndEmitPresence(roomName);
    } catch (err: any) {
      this.logger.warn(`Redis presence error: ${err.message}`);
    }
  }

  async trackUserLeave(roomName: string, userId: string, role: string) {
    const isTeacher = role === 'INSTRUCTOR' || role === 'ADMIN';
    const redisKey = `live-room:${roomName}`;

    try {
      const client = this.redisService.getClient();
      if (isTeacher) {
        await client.hset(redisKey, 'teacherState', 'OFFLINE');
      } else {
        await client.srem(`${redisKey}:students`, userId);
      }

      await this.updateAndEmitPresence(roomName);
    } catch (err: any) {
      this.logger.warn(`Redis presence leave error: ${err.message}`);
    }
  }

  async updateAndEmitPresence(roomName: string) {
    const redisKey = `live-room:${roomName}`;
    try {
      const client = this.redisService.getClient();
      const teacherState =
        (await client.hget(redisKey, 'teacherState')) || 'WAITING';
      const studentIds = await client.smembers(`${redisKey}:students`);
      const viewerCount = studentIds.length;

      const presenceData = {
        roomName,
        teacherState,
        viewerCount,
        activeStudentsCount: viewerCount,
        isTeacherOnline: teacherState === 'LIVE',
        updatedAt: new Date(),
      };

      if (this.broadcastGateway.server) {
        this.broadcastGateway.server
          .to(`room:${roomName}`)
          .emit('room-presence-updated', presenceData);
      }

      return presenceData;
    } catch (_) {
      return {
        roomName,
        teacherState: 'WAITING',
        viewerCount: 0,
        isTeacherOnline: false,
      };
    }
  }
}
