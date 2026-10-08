import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService) {}

  calculateRankTitle(level: number): string {
    if (level >= 15) return 'Grandmaster';
    if (level >= 10) return 'Adept';
    if (level >= 6) return 'Scholar';
    if (level >= 3) return 'Apprentice';
    return 'Novice';
  }

  async getUserStats(tenantId: string, userId: string) {
    let stats = await this.prisma.userGamification.findUnique({
      where: { userId },
    });

    if (!stats) {
      stats = await this.prisma.userGamification.create({
        data: {
          tenantId: tenantId || 'default',
          userId,
          xp: 0,
          level: 1,
          streakDays: 1,
          coins: 0,
          rankTitle: 'Novice',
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
    const userStats = await this.getUserStats(tenantId, userId);
    const newXp = (userStats.stats.xp || 0) + amount;
    const newLevel = Math.floor(newXp / 300) + 1;
    const newRank = this.calculateRankTitle(newLevel);

    return this.prisma.userGamification.update({
      where: { userId },
      data: {
        xp: newXp,
        level: newLevel,
        rankTitle: newRank,
      },
    });
  }

  async getBadges(userId: string) {
    return this.prisma.userBadge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
    });
  }

  async awardBadge(userId: string, badgeName: string, badgeIcon: string, category = 'Academic') {
    const existing = await this.prisma.userBadge.findFirst({
      where: { userId, badgeName },
    });
    if (existing) return existing;

    return this.prisma.userBadge.create({
      data: {
        userId,
        badgeName,
        badgeIcon,
        category,
      },
    });
  }

  async getMissions(userId: string) {
    let missions = await this.prisma.dailyMission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (missions.length === 0) {
      const defaultMissions = [
        {
          userId,
          title: 'Complete 1 Interactive Lesson',
          xpReward: 50,
          isCompleted: false,
        },
        {
          userId,
          title: 'Attempt an Assessment or Quiz',
          xpReward: 40,
          isCompleted: false,
        },
        {
          userId,
          title: 'Participate in Study Group Discussion',
          xpReward: 30,
          isCompleted: false,
        },
      ];

      for (const m of defaultMissions) {
        await this.prisma.dailyMission.create({ data: m });
      }

      missions = await this.prisma.dailyMission.findMany({ where: { userId } });
    }

    return missions;
  }

  async completeMission(missionId: string) {
    const mission = await this.prisma.dailyMission.findUnique({
      where: { id: missionId },
    });
    if (!mission) throw new NotFoundException('Mission not found.');

    const updated = await this.prisma.dailyMission.update({
      where: { id: missionId },
      data: { isCompleted: true },
    });

    await this.addXp('default', mission.userId, mission.xpReward);
    return updated;
  }

  async getLeaderboard(tenantId: string) {
    const tenant = tenantId || 'default';
    const topGamers = await this.prisma.userGamification.findMany({
      where: { tenantId: tenant },
      orderBy: { xp: 'desc' },
      take: 10,
    });

    if (topGamers.length === 0) {
      return [];
    }

    const userIds = topGamers.map((g) => g.userId);
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, firstName: true, lastName: true, avatarUrl: true },
    });
    const userMap = new Map(users.map((u) => [u.id, u]));

    return topGamers.map((g, index) => {
      const user = userMap.get(g.userId);
      const name = user
        ? `${user.firstName} ${user.lastName || ''}`.trim()
        : 'Student';
      return {
        rank: index + 1,
        name: name || 'Student',
        xp: g.xp,
        level: g.level,
        avatar:
          user?.avatarUrl ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        title: g.rankTitle,
      };
    });
  }

  async getRecommendations(tenantId: string, userId: string) {
    const tenant = tenantId || 'default';
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true },
    });
    const enrolledIds = enrollments.map((e) => e.courseId);

    const recCourses = await this.prisma.course.findMany({
      where: {
        tenantId: tenant,
        status: 'PUBLISHED',
        id: { notIn: enrolledIds },
      },
      take: 3,
      select: { id: true, title: true, description: true },
    });

    return recCourses.map((c, idx) => ({
      id: c.id,
      itemType: 'COURSE',
      title: c.title,
      description: c.description || 'Recommended for your academic curriculum',
      matchScore: 98 - idx * 4,
      reason: 'Personalized next step in your curriculum',
    }));
  }
}
