// @ts-nocheck
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class GamificationService {
  constructor(private prisma: PrismaService) {}

  async recordActivity(tenantId: string, studentId: string) {
    const profile = await this.prisma.studentGamification.upsert({
      where: { studentId },
      create: { tenantId, studentId, currentStreak: 1, rewardPoints: 10 },
      update: {},
    });

    const now = new Date();
    const lastActive = new Date(profile.lastActivityDate);
    const diffInHours = (now.getTime() - lastActive.getTime()) / (1000 * 3600);

    if (diffInHours >= 24 && diffInHours < 48) {
      // User continued their streak
      const updatedStreak = profile.currentStreak + 1;
      return this.prisma.studentGamification.update({
        where: { studentId },
        data: {
          currentStreak: updatedStreak,
          longestStreak: Math.max(updatedStreak, profile.longestStreak),
          rewardPoints: { increment: 15 },
        },
      });
    } else if (diffInHours >= 48) {
      // Streak broken
      return this.prisma.studentGamification.update({
        where: { studentId },
        data: { currentStreak: 1 },
      });
    }

    return profile;
  }
}

