// @ts-nocheck
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../core/redis/redis.service';

@Injectable()
export class GradingWorker {
  private readonly logger = new Logger(GradingWorker.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  /**
   * BullMQ worker process method
   */
  async processGradingJob(job: { data: { attemptId: string } }) {
    const { attemptId } = job.data;
    this.logger.log(`Grading attempt: ${attemptId}`);

    // 1. Fetch selections from Redis
    const redisKey = `exam_attempt:${attemptId}`;
    const cachedStateStr = await this.redis.get(redisKey);
    
    if (!cachedStateStr) {
      this.logger.warn(`No state found in Redis for attempt ${attemptId}`);
      return;
    }

    const state = JSON.parse(cachedStateStr);
    const selections = state.selections; // Map of questionId -> selectedOptionId

    // 2. Load Attempt & Exam Info
    const attempt = await this.prisma.extended.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        exam: {
          include: {
            sections: {
              include: {
                questions: { include: { options: true } }
              }
            }
          }
        }
      }
    });

    if (!attempt) return;

    let totalScore = 0;

    // 3. Evaluate Questions
    for (const section of attempt.exam.sections) {
      for (const question of section.questions) {
        const studentAnswerId = selections[question.id];
        if (studentAnswerId) {
          const correctOption = question.options.find(opt => opt.isCorrect);
          if (correctOption && studentAnswerId === correctOption.id) {
            totalScore += Number(question.marks);
          } else {
            // Subtract negative marks
            totalScore -= Number(question.negativeMarks);
          }
        }
      }
    }

    // 4. Update Database
    await this.prisma.extended.examAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'EVALUATED',
        scoreObtained: totalScore,
      }
    });

    // 5. Cleanup Redis
    await this.redis.del(redisKey);

    this.logger.log(`Attempt ${attemptId} graded successfully. Score: ${totalScore}`);
  }
}

