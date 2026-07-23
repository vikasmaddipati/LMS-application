import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExamService {
  constructor(private readonly prisma: PrismaService) {}

  async createExam(tenantId: string, dto: any) {
    return this.prisma.exam.create({
      data: {
        tenantId,
        title: dto.title,
        testSeriesId: dto.testSeriesId || null,
        durationMinutes: dto.durationMinutes || 60,
        totalMarks: dto.totalMarks || 100,
        passingMarks: dto.passingMarks || 40,
        negativeMarkingRatio: dto.negativeMarkingRatio || 0.25,
        isProctored: dto.isProctored !== undefined ? dto.isProctored : true,
        maxViolations: dto.maxViolations || 3,
        status: dto.status || 'DRAFT',
      },
    });
  }

  async listExams(tenantId: string, query: { page?: number; limit?: number; search?: string }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, query.limit || 20);
    const skip = (page - 1) * limit;

    const where: any = { tenantId };
    if (query.search) {
      where.title = { contains: query.search };
    }

    const [data, total] = await Promise.all([
      this.prisma.exam.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sections: {
            include: {
              _count: { select: { questions: true } },
            },
          },
          _count: { select: { attempts: true } },
        },
      }),
      this.prisma.exam.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getExamById(tenantId: string, examId: string) {
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, tenantId },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            questions: {
              select: {
                id: true,
                type: true,
                questionText: true,
                passageText: true,
                mediaUrl: true,
                options: true,
                positiveMarks: true,
                negativeMarks: true,
              },
            },
          },
        },
      },
    });

    if (!exam) throw new NotFoundException('Exam not found.');
    return exam;
  }

  async startExamAttempt(tenantId: string, examId: string, userId: string) {
    const exam = await this.prisma.exam.findFirst({ where: { id: examId, tenantId } });
    if (!exam) throw new NotFoundException('Exam not found.');

    // Check existing active attempt
    const existingAttempt = await this.prisma.examAttempt.findFirst({
      where: { examId, userId, status: 'IN_PROGRESS' },
    });

    if (existingAttempt) {
      return existingAttempt;
    }

    return this.prisma.examAttempt.create({
      data: {
        tenantId,
        examId,
        userId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });
  }

  async syncExamState(attemptId: string, userId: string, state: any) {
    const attempt = await this.prisma.examAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');
    if (attempt.userId !== userId) throw new ForbiddenException('Not your attempt');
    if (attempt.status !== 'IN_PROGRESS') throw new ForbiddenException('Exam is no longer active');

    await this.prisma.examAttemptState.upsert({
      where: { attemptId },
      update: { stateJson: state },
      create: {
        attemptId,
        stateJson: state,
      },
    });

    return { status: 'synced' };
  }

  async getExamState(attemptId: string, userId: string) {
    const attempt = await this.prisma.examAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt || attempt.userId !== userId) {
      throw new ForbiddenException('Invalid attempt');
    }

    const stateRecord = await this.prisma.examAttemptState.findUnique({
      where: { attemptId },
    });

    return stateRecord?.stateJson || { selections: {}, activeQuestionId: null, timeRemainingSeconds: null };
  }

  async submitExam(attemptId: string, userId: string, answers?: any) {
    const attempt = await this.prisma.examAttempt.findUnique({
      where: { id: attemptId, userId },
      include: { exam: { include: { sections: { include: { questions: true } } } } },
    });

    if (!attempt) throw new NotFoundException('Attempt not found');
    if (attempt.status === 'SUBMITTED') return { status: 'already_submitted', attempt };

    // Simple synchronous auto-grading for MCQ questions
    let score = 0;
    const userSelections = answers || {};

    attempt.exam.sections.forEach(section => {
      section.questions.forEach(q => {
        const selected = userSelections[q.id];
        if (selected !== undefined && q.correctAnswer) {
          if (String(selected).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) {
            score += Number(q.positiveMarks);
          } else {
            score -= Number(q.negativeMarks);
          }
        }
      });
    });

    const updatedAttempt = await this.prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        status: 'SUBMITTED',
        scoreObtained: Math.max(0, score),
        submittedAt: new Date(),
      },
    });

    return { status: 'submitted', scoreObtained: updatedAttempt.scoreObtained, attemptId };
  }
}
