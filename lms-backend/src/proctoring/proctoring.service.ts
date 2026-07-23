// @ts-nocheck
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../core/redis/redis.service';

@Injectable()
export class ProctoringService {
  private readonly logger = new Logger(ProctoringService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  /**
   * Analyze webcam frame buffer for anomalies using ML.
   * Note: Stubbed for actual AWS Rekognition / TensorFlow integration
   */
  async analyzeFrame(attemptId: string, imageBuffer: Buffer) {
    // 1. Send imageBuffer to AWS Rekognition DetectFaces API
    // 2. Parse response to determine anomalies
    
    // Stub: Simulate random detection
    const facesDetected = 1; // normally parsed from Rekognition
    
    let violation: 'FACE_MISSING' | 'MULTIPLE_FACES' | null = null;
    
    if (facesDetected === 0) violation = 'FACE_MISSING';
    if (facesDetected > 1) violation = 'MULTIPLE_FACES';

    if (violation) {
      await this.logViolation(attemptId, violation);
      return { status: 'violation', violation };
    }

    return { status: 'ok' };
  }

  async logViolation(attemptId: string, type: any) {
    // 1. Fetch Attempt
    const attempt = await this.prisma.extended.examAttempt.findUnique({
      where: { id: attemptId },
      include: { exam: true }
    });

    if (!attempt) return;

    // 2. Insert Violation Log
    await this.prisma.extended.proctoringLog.create({
      data: {
        attemptId,
        violationType: type,
        snapshotUrl: 'https://s3.../snapshot.jpg' // Assuming we uploaded it
      }
    });

    // 3. Increment Redis Violation Counter
    const redisCountKey = `proctor_violations:${attemptId}`;
    const currentViolations = await this.redis.client.incr(redisCountKey);

    this.logger.warn(`Attempt ${attemptId} violation logged. Count: ${currentViolations}`);

    // 4. Terminate Exam if Exceeds Max
    const maxAllowed = attempt.exam.maxViolations;
    if (currentViolations >= maxAllowed) {
      this.logger.error(`Attempt ${attemptId} exceeded max violations. LOCKDOWN INITIATED.`);
      
      await this.prisma.extended.examAttempt.update({
        where: { id: attemptId },
        data: {
          status: 'TERMINATED_BY_PROCTOR',
          violationCount: currentViolations,
          submittedAt: new Date(), // Auto submit on lockdown
        }
      });
      
      // Update Exam module state / flush Redis state
      await this.redis.del(`exam_attempt:${attemptId}`);
    } else {
      // Sync DB count periodically
      await this.prisma.extended.examAttempt.update({
        where: { id: attemptId },
        data: { violationCount: currentViolations }
      });
    }
  }
}

