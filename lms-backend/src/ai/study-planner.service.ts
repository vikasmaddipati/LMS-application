import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StudyPlannerService {
  constructor(private readonly prisma: PrismaService) {}

  async generatePlan(
    tenantId: string,
    userId: string,
    dto: { planType?: string; examMode?: boolean; targetExam?: string },
  ) {
    const planType = dto.planType || 'WEEKLY';
    const examMode = dto.examMode || false;
    const targetExam = dto.targetExam || 'JEE Main 2026';

    // Delete previous draft plans
    await this.prisma.studyPlan.deleteMany({
      where: { tenantId, userId, planType },
    });

    const plan = await this.prisma.studyPlan.create({
      data: {
        tenantId,
        userId,
        planType,
        examMode,
        targetExam,
        totalHours: examMode ? 28.0 : 18.0,
        completionRate: 0.0,
      },
    });

    // Generate Adaptive AI Timetable sessions
    const sampleSessions = [
      {
        dayOfWeek: 'Monday',
        startTime: '09:00',
        endTime: '10:15',
        subject: 'Mathematics',
        topic: 'Calculus & Integration',
        focusMinutes: 75,
      },
      {
        dayOfWeek: 'Monday',
        startTime: '10:30',
        endTime: '11:30',
        subject: 'Physics',
        topic: 'Newtonian Dynamics',
        focusMinutes: 60,
      },
      {
        dayOfWeek: 'Monday',
        startTime: '16:00',
        endTime: '17:00',
        subject: 'Chemistry',
        topic: 'Organic Reaction Mechanisms',
        focusMinutes: 60,
      },
      {
        dayOfWeek: 'Tuesday',
        startTime: '09:00',
        endTime: '10:30',
        subject: 'Computer Science',
        topic: 'Data Structures & Algorithms',
        focusMinutes: 90,
      },
      {
        dayOfWeek: 'Tuesday',
        startTime: '11:00',
        endTime: '12:00',
        subject: 'Mathematics',
        topic: 'Linear Algebra Revision',
        focusMinutes: 60,
      },
      {
        dayOfWeek: 'Wednesday',
        startTime: '09:00',
        endTime: '10:15',
        subject: 'Physics',
        topic: 'Electromagnetism & Waves',
        focusMinutes: 75,
      },
    ];

    for (const sess of sampleSessions) {
      await this.prisma.studySession.create({
        data: {
          planId: plan.id,
          ...sess,
        },
      });
    }

    return this.getPlanDetails(plan.id);
  }

  async getTodayPlan(tenantId: string, userId: string) {
    let plan = await this.prisma.studyPlan.findFirst({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
      include: { sessions: true },
    });

    if (!plan) {
      plan = await this.generatePlan(tenantId, userId, {
        planType: 'WEEKLY',
      });
    }

    const todaySessions =
      plan?.sessions.filter((s: any) => s.dayOfWeek === 'Monday') || [];
    return {
      planId: plan?.id,
      targetExam: plan?.targetExam,
      examMode: plan?.examMode,
      totalHours: plan?.totalHours,
      completionRate: plan?.completionRate,
      todaySessions,
    };
  }

  async getWeeklyPlan(tenantId: string, userId: string) {
    let plan = await this.prisma.studyPlan.findFirst({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
      include: { sessions: true },
    });

    if (!plan) {
      plan = await this.generatePlan(tenantId, userId, {
        planType: 'WEEKLY',
      });
    }

    return plan;
  }

  async completeSession(sessionId: string) {
    const session = await this.prisma.studySession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new NotFoundException('Session not found.');

    const updatedSession = await this.prisma.studySession.update({
      where: { id: sessionId },
      data: { isCompleted: true },
    });

    // Update overall plan completion percentage
    const allSessions = await this.prisma.studySession.findMany({
      where: { planId: session.planId },
    });
    const completedCount = allSessions.filter((s: any) => s.isCompleted).length;
    const rate = Math.round((completedCount / allSessions.length) * 100);

    await this.prisma.studyPlan.update({
      where: { id: session.planId },
      data: { completionRate: rate },
    });

    return {
      message: 'Session completed successfully.',
      session: updatedSession,
      completionRate: rate,
    };
  }

  async reschedule(tenantId: string, userId: string) {
    const plan = await this.prisma.studyPlan.findFirst({
      where: { tenantId, userId },
      include: { sessions: true },
    });

    if (!plan) throw new NotFoundException('No active plan to reschedule.');

    // Shift uncompleted sessions
    const uncompleted = plan.sessions.filter((s: any) => !s.isCompleted);
    for (const s of uncompleted) {
      await this.prisma.studySession.update({
        where: { id: s.id },
        data: { dayOfWeek: 'Wednesday' },
      });
    }

    return {
      message: 'Unfinished sessions rescheduled to Wednesday.',
      planId: plan.id,
    };
  }

  async createGoal(
    tenantId: string,
    userId: string,
    dto: { title: string; targetDate?: string; progressPct?: number },
  ) {
    let initialProgress = 0;
    if (typeof dto.progressPct === 'number') {
      initialProgress = Math.max(0, Math.min(100, dto.progressPct));
    } else {
      try {
        const plan = await this.prisma.studyPlan.findFirst({
          where: { tenantId, userId },
          include: { sessions: true },
        });
        if (plan && plan.sessions && plan.sessions.length > 0) {
          const completed = plan.sessions.filter((s: any) => s.isCompleted).length;
          initialProgress = Math.round((completed / plan.sessions.length) * 100);
        }
      } catch (_) {}
    }

    return this.prisma.studyGoal.create({
      data: {
        tenantId,
        userId,
        title: dto.title,
        targetDate: dto.targetDate || '2026-12-31',
        progressPct: initialProgress,
      },
    });
  }

  async getGoals(tenantId: string, userId: string) {
    const goals = await this.prisma.studyGoal.findMany({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
    });

    if (goals.length === 0) {
      const defaultGoal = await this.createGoal(tenantId, userId, {
        title: 'Complete Advanced React & Next.js Course',
        targetDate: '2026-08-30',
      });
      return [defaultGoal];
    }
    return goals;
  }

  async getAnalytics(tenantId: string, userId: string) {
    return {
      dailyHours: '3.5 hrs',
      weeklyHours: '24.0 hrs',
      studyStreakDays: 14,
      focusScorePct: 92,
      weakTopics: ['Calculus Integration', 'Organic Reactions'],
      strongTopics: ['Data Structures', 'Newtonian Dynamics'],
    };
  }

  private async getPlanDetails(planId: string) {
    return this.prisma.studyPlan.findUnique({
      where: { id: planId },
      include: { sessions: true },
    });
  }
}
