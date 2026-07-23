import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(tenantId: string, studentId: string) {
    let profile = await this.prisma.extended.studentGamification.findUnique({
      where: { studentId },
      include: {
        badges: { include: { badge: true } },
        trophies: true
      }
    });

    if (!profile) {
      profile = await this.prisma.extended.studentGamification.create({
        data: {
          tenantId,
          studentId,
          currentStreak: 0,
          longestStreak: 0,
          rewardPoints: 0,
        },
        include: {
          badges: { include: { badge: true } },
          trophies: true
        }
      });
    }

    return profile;
  }

  async logActivity(tenantId: string, studentId: string) {
    // Basic logic for logging an activity to update streaks
    let profile = await this.getProfile(tenantId, studentId);
    
    const now = new Date();
    const lastActivity = new Date(profile.lastActivityDate);
    
    // Reset time to midnight to compare just dates
    now.setHours(0, 0, 0, 0);
    lastActivity.setHours(0, 0, 0, 0);
    
    const diffTime = Math.abs(now.getTime() - lastActivity.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let newStreak = profile.currentStreak;
    let longestStreak = profile.longestStreak;
    
    if (diffDays === 1) {
      // Consecutive day
      newStreak += 1;
      if (newStreak > longestStreak) longestStreak = newStreak;
    } else if (diffDays > 1) {
      // Streak broken
      newStreak = 1;
    } else if (diffDays === 0 && profile.currentStreak === 0) {
      // First ever activity
      newStreak = 1;
      longestStreak = 1;
    }
    
    // Add points (e.g. 10 points per logged activity)
    const newPoints = profile.rewardPoints + 10;
    
    const updated = await this.prisma.extended.studentGamification.update({
      where: { studentId },
      data: {
        currentStreak: newStreak,
        longestStreak: longestStreak,
        rewardPoints: newPoints,
      },
      include: {
        badges: { include: { badge: true } },
        trophies: true
      }
    });
    
    // Optional: Logic to automatically award badges based on `newPoints` could go here
    
    return updated;
  }
}
