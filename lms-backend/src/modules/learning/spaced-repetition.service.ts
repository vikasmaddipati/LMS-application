// @ts-nocheck
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class SpacedRepetitionService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Evaluates student response (quality q: 0-5) using SuperMemo SM-2
   */
  async processCardReview(userId: string, cardId: string, quality: number) {
    if (quality < 0 || quality > 5) {
      throw new Error('Quality score must be between 0 and 5.');
    }

    const existingProgress = await this.prisma.flashcardProgress.findUnique({
      where: { userId_cardId: { userId, cardId } },
    });

    let easinessFactor = existingProgress?.easinessFactor ?? 2.5;
    let repetitions = existingProgress?.repetitions ?? 0;
    let intervalDays = existingProgress?.intervalDays ?? 0;

    if (quality >= 3) {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.round(intervalDays * easinessFactor);
      }
      repetitions += 1;
    } else {
      repetitions = 0;
      intervalDays = 1;
    }

    // Update Easiness Factor (EF')
    easinessFactor =
      easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easinessFactor < 1.3) easinessFactor = 1.3;

    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + intervalDays);

    return this.prisma.flashcardProgress.upsert({
      where: { userId_cardId: { userId, cardId } },
      update: {
        easinessFactor,
        intervalDays,
        repetitions,
        nextReviewDate,
      },
      create: {
        userId,
        cardId,
        easinessFactor,
        intervalDays,
        repetitions,
        nextReviewDate,
      },
    });
  }
}

