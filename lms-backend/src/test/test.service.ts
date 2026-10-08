import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../core/redis/redis.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TestService {
  private readonly logger = new Logger(TestService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Instantly caches a student's answer into Redis.
   * If their browser crashes, they lose NO data.
   */
  async saveAnswerState(
    tenantId: string,
    testId: string,
    userId: string,
    questionId: string,
    answer: string,
  ) {
    const cacheKey = `tenant:${tenantId}:test:${testId}:user:${userId}`;

    // Store as a Redis hash
    await this.redis.hset(cacheKey, questionId, answer);

    // Expire the cache 2 hours after the test ends
    await this.redis.expire(cacheKey, 60 * 60 * 2);

    return { status: 'cached' };
  }

  /**
   * Recovers the entire test state from Redis.
   */
  async recoverTestState(tenantId: string, testId: string, userId: string) {
    const cacheKey = `tenant:${tenantId}:test:${testId}:user:${userId}`;
    return this.redis.hgetall(cacheKey);
  }

  /**
   * Logs AI Proctoring anomalies into the database.
   */
  async flagAnomaly(
    tenantId: string,
    testId: string,
    userId: string,
    anomalyType: string,
    confidence: number,
  ) {
    this.logger.warn(
      `PROCTORING ALERT: Tenant ${tenantId} | User ${userId} | ${anomalyType} | Confidence: ${confidence}`,
    );

    // In production, write this to a ProctoringLogs table via Prisma
    return { logged: true, type: anomalyType };
  }
}
