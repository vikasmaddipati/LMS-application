import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService) {}

  async getUserStats(tenantId: string, userId: string) {
    let stats = await this.prisma.userGamification.findUnique({
      where: { userId },
    });

    if (!stats) {
      stats = await this.prisma.userGamification.create({
        data: {
          tenantId,
          userId,
          xp: 1250,
          level: 4,
          streakDays: 14,
          coins: 320,
          rankTitle: 'Scholar III',
        },
      });
    }

    const badges = await this.getBadges(userId);
    const missions = await this.getMissions(userId);
    const recommendations = await this.getRecommendations(tenantId, userId);

    return {
      stats,
      badges,
      missions,
      recommendations,
    };
  }

  async addXp(tenantId: string, userId: string, amount: number) {
    const stats = await this.getUserStats(tenantId, userId);
    const newXp = stats.stats.xp + amount;
    const newLevel = Math.floor(newXp / 300) + 1;

    return this.prisma.userGamification.update({
      where: { userId },
      data: {
        xp: newXp,
        level: newLevel,
      },
    });
  }

  async getBadges(userId: string) {
    let badges = await this.prisma.userBadge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });

    if (badges.length === 0) {
      const defaultBadges = [
        { userId, badgeName: "First Steps", badgeIcon: "🚀", category: "Milestone" },
        { userId, badgeName: "7-Day Streak Master", badgeIcon: "🔥", category: "Consistency" },
        { userId, badgeName: "Quiz Master", badgeIcon: "🏆", category: "Academic" },
        { userId, badgeName: "AI Explorer", badgeIcon: "🤖", category: "Technology" },
      ];

      for (const b of defaultBadges) {
        await this.prisma.userBadge.create({ data: b });
      }

      badges = await this.prisma.userBadge.findMany({ where: { userId } });
    }

    return badges;
  }

  async getMissions(userId: string) {
    let missions = await this.prisma.dailyMission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (missions.length === 0) {
      const defaultMissions = [
        { userId, title: "Complete 1 Lesson on System Design", xpReward: 50, isCompleted: true },
        { userId, title: "Solve 1 Doubt using AI Tutor", xpReward: 30, isCompleted: false },
        { userId, title: "Achieve > 80% on Daily Speed Quiz", xpReward: 75, isCompleted: false },
      ];

      for (const m of defaultMissions) {
        await this.prisma.dailyMission.create({ data: m });
      }

      missions = await this.prisma.dailyMission.findMany({ where: { userId } });
    }

    return missions;
  }

  async completeMission(missionId: string) {
    const mission = await this.prisma.dailyMission.findUnique({ where: { id: missionId } });
    if (!mission) throw new NotFoundException('Mission not found.');

    const updated = await this.prisma.dailyMission.update({
      where: { id: missionId },
      data: { isCompleted: true },
    });

    await this.addXp('default', mission.userId, mission.xpReward);
    return updated;
  }

  async getLeaderboard(tenantId: string) {
    return [
      { rank: 1, name: "Deekshith J.", xp: 3450, level: 11, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100", title: "Master II" },
      { rank: 2, name: "Priya Sharma", xp: 3120, level: 10, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", title: "Scholar I" },
      { rank: 3, name: "Rahul Verma", xp: 2890, level: 9, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", title: "Scholar I" },
      { rank: 4, name: "Ananya Roy", xp: 2640, level: 8, avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100", title: "Scholar II" },
      { rank: 5, name: "Karthik Nair", xp: 2400, level: 7, avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100", title: "Scholar III" },
    ];
  }

  async getRecommendations(tenantId: string, userId: string) {
    return [
      { id: "r1", itemType: "COURSE", title: "Distributed Systems Architecture", description: "Based on your 98% match in System Design & React", matchScore: 98, reason: "Next step for Software Engineering Track" },
      { id: "r2", itemType: "QUIZ", title: "Calculus Revision Speed Test", description: "AI identified 12% accuracy drop in Integration", matchScore: 94, reason: "Weak topic practice recommendation" },
      { id: "r3", itemType: "VIDEO", title: "15-Min Summary: Organic Chemistry", description: "One-page visual summary lecture", matchScore: 91, reason: "High-yield exam topic" },
    ];
  }
}
