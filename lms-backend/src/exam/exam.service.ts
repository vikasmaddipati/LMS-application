import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../core/redis/redis.service';

@Injectable()
export class ExamService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async syncExamState(attemptId: string, userId: string, state: any) {
    // Basic authorization
    const attempt = await this.prisma.extended.examAttempt.findUnique({
      where: { id: attemptId }
    });

    if (!attempt) throw new NotFoundException('Attempt not found');
    if (attempt.userId !== userId) throw new ForbiddenException('Not your attempt');
    if (attempt.status !== 'IN_PROGRESS') throw new ForbiddenException('Exam is not active');

    // TTL = Exam Duration + 30 mins grace
    // We expect state payload to contain { activeQuestionId: string, selections: object, timeRemainingSeconds: number }
    const redisKey = `exam_attempt:${attemptId}`;
    const ttlSeconds = (180 * 60) + 1800; // e.g. 3 hours + 30m

    // In a real app we'd stringify or use Redis Hashes. ioredis stringify for now:
    await this.redisService.set(redisKey, JSON.stringify(state), ttlSeconds);

    return { status: 'synced' };
  }

  async getExamState(attemptId: string, userId: string) {
    const attempt = await this.prisma.extended.examAttempt.findUnique({
      where: { id: attemptId }
    });

    if (!attempt || attempt.userId !== userId) {
      throw new ForbiddenException('Invalid attempt');
    }

    const redisKey = `exam_attempt:${attemptId}`;
    const cachedState = await this.redisService.get(redisKey);

    if (cachedState) {
      return JSON.parse(cachedState);
    }

    // Fallback: If not in redis, they either just started or it expired.
    // Return empty initialization state
    return {
      activeQuestionId: null,
      selections: {},
      timeRemainingSeconds: null
    };
  }

  async submitExam(attemptId: string, userId: string) {
    // 1. Mark in DB as SUBMITTED
    const attempt = await this.prisma.extended.examAttempt.update({
      where: { id: attemptId, userId },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
      }
    });

    // 2. Queue for background grading via BullMQ
    // Placeholder for actual BullMQ trigger
    this.triggerGradingWorker(attemptId);

    return { status: 'submitted', attemptId };
  }

  private triggerGradingWorker(attemptId: string) {
    // In actual implementation: await this.gradingQueue.add('grade', { attemptId })
    console.log(`[Queue] Triggered grading for attempt ${attemptId}`);
  }
}
