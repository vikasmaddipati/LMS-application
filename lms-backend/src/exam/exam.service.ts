import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ExamService {
  constructor(private readonly prisma: PrismaService) {}

  async listExams(tenantId: string) {
    const exams = await this.prisma.examTestPaper.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { createdAt: 'desc' },
    });

    if (exams.length === 0) {
      const defaultExams = [
        {
          tenantId: tenantId || 'default',
          title: 'JEE Main 2026 Full Length Mock Test #4',
          category: 'Mock Test',
          durationMinutes: 180,
          totalMarks: 300.0,
          passingMarks: 120.0,
          questionsCount: 30,
          instructions:
            'TCS iON Examination Rules Apply: Fullscreen lockdown enabled. Do not switch tabs. 4 marks for correct, -1 mark for incorrect.',
          isProctored: true,
        },
        {
          tenantId: tenantId || 'default',
          title: 'Full-Stack Web Dev & System Design Assessment',
          category: 'Coding Test',
          durationMinutes: 60,
          totalMarks: 100.0,
          passingMarks: 40.0,
          questionsCount: 15,
          instructions:
            'Test your React 19, Next.js, and System Design knowledge with proctored AI evaluation.',
          isProctored: true,
        },
      ];

      for (const ex of defaultExams) {
        await this.prisma.examTestPaper.create({ data: ex });
      }

      return this.prisma.examTestPaper.findMany({
        where: { tenantId: tenantId || 'default' },
      });
    }

    return exams;
  }

  async createExam(tenantId: string, dto: any) {
    const exam = await this.prisma.examTestPaper.create({
      data: {
        tenantId: tenantId || 'default',
        title: dto.title,
        category: dto.category || 'Practice Test',
        durationMinutes: dto.durationMinutes ? parseInt(dto.durationMinutes) : 60,
        totalMarks: dto.totalMarks ? parseFloat(dto.totalMarks) : 100.0,
        passingMarks: dto.passingMarks ? parseFloat(dto.passingMarks) : 40.0,
        questionsCount: dto.questions && Array.isArray(dto.questions) ? dto.questions.length : (dto.questionsCount || 10),
        instructions: dto.instructions || 'Standard examination rules apply.',
        isProctored: dto.isProctored !== undefined ? Boolean(dto.isProctored) : true,
      },
    });

    if (dto.questions && Array.isArray(dto.questions) && dto.questions.length > 0) {
      for (const q of dto.questions) {
        await this.prisma.examPaperQuestion.create({
          data: {
            examId: exam.id,
            sectionId: q.section || 'General',
            questionText: q.questionText,
            questionType: q.questionType || 'SINGLE_MCQ',
            optionsJson: q.options || ['A', 'B', 'C', 'D'],
            correctAnswer: q.correctAnswer || 'A',
            marks: q.marks ? parseFloat(q.marks) : 4.0,
            negativeMarks: q.negativeMarks ? parseFloat(q.negativeMarks) : -1.0,
            explanation: q.explanation || '',
          },
        }).catch(() => {});
      }
    }

    return exam;
  }

  async getExamById(examId: string) {
    const exam = await this.prisma.examTestPaper.findUnique({
      where: { id: examId },
    });

    if (!exam) throw new NotFoundException('Exam test paper not found.');

    const dbQuestions = await this.prisma.examPaperQuestion.findMany({
      where: { examId },
    }).catch(() => []);

    const questions = [
      {
        id: 'q1',
        section: 'Physics',
        type: 'SINGLE_MCQ',
        questionText:
          'Two bodies of masses 1kg and 3kg have position vectors (i + 2j + k) and (-3i - 2j + k) respectively. The center of mass is at:',
        options: [
          '(A) -2i + j + k',
          '(B) -2i + 0j + k',
          '(C) -i - j + k',
          '(D) -2i - 2j + k',
        ],
        correctAnswer: '(B) -2i + 0j + k',
        marks: 4,
        negativeMarks: -1,
        explanation:
          'R_cm = (m1*r1 + m2*r2) / (m1 + m2) = (1*(i+2j+k) + 3*(-3i-2j+k))/4 = (-8i + 0j + 4k)/4 = -2i + 0j + k',
      },
      {
        id: 'q2',
        section: 'Chemistry',
        type: 'SINGLE_MCQ',
        questionText:
          'Which of the following compounds has the highest dipole moment?',
        options: [
          '(A) Cis-1,2-dichloroethylene',
          '(B) Trans-1,2-dichloroethylene',
          '(C) 1,4-dichlorobenzene',
          '(D) Carbon tetrachloride',
        ],
        correctAnswer: '(A) Cis-1,2-dichloroethylene',
        marks: 4,
        negativeMarks: -1,
        explanation:
          'Cis-isomer has bond dipoles reinforcing each other, resulting in a net dipole moment.',
      },
      {
        id: 'q3',
        section: 'Mathematics',
        type: 'NUMERIC',
        questionText:
          'Find the value of integral ∫₀^(π/2) (sin^5(x) / (sin^5(x) + cos^5(x))) dx',
        options: [],
        correctAnswer: '0.785',
        marks: 4,
        negativeMarks: 0,
        explanation:
          'Using property ∫₀^a f(x)dx = ∫₀^a f(a-x)dx, 2I = ∫₀^(π/2) 1 dx = π/2 => I = π/4 ≈ 0.785',
      },
    ];

    const mappedDbQuestions = dbQuestions.map(q => ({
      id: q.id,
      section: q.sectionId || 'General',
      type: q.questionType,
      questionText: q.questionText,
      options: (q.optionsJson as any) || [],
      correctAnswer: q.correctAnswer,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      explanation: q.explanation || '',
    }));

    return {
      ...exam,
      sections: [
        { id: 'sec1', title: 'Physics', durationMinutes: 20 },
        { id: 'sec2', title: 'Chemistry', durationMinutes: 20 },
        { id: 'sec3', title: 'Mathematics', durationMinutes: 20 },
      ],
      questions: mappedDbQuestions.length > 0 ? mappedDbQuestions : questions,
    };
  }

  async submitExam(
    tenantId: string,
    examId: string,
    userId: string,
    answers: any,
    timeTakenSec: number,
  ) {
    const exam = await this.getExamById(examId);

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;

    exam.questions.forEach((q: any) => {
      const selected = answers[q.id];
      if (selected !== undefined && selected !== null && selected !== '') {
        if (
          String(selected).trim().toLowerCase() ===
          String(q.correctAnswer).trim().toLowerCase()
        ) {
          score += q.marks;
          correctCount++;
        } else {
          score += q.negativeMarks; // Negative mark deduction
          wrongCount++;
        }
      }
    });

    const totalAnswered = correctCount + wrongCount;
    const accuracyPct =
      totalAnswered > 0
        ? Number(((correctCount / totalAnswered) * 100).toFixed(1))
        : 0;
    const finalScore = Math.max(0, score);
    const tenant = tenantId || 'default';

    // Deterministic Rank: Count submissions with higher score in this tenant
    const higherScoreCount = await this.prisma.examPaperSubmission.count({
      where: {
        tenantId: tenant,
        examId,
        score: { gt: finalScore },
      },
    });
    const calculatedRank = higherScoreCount + 1;

    const totalSubmissions = await this.prisma.examPaperSubmission.count({
      where: { tenantId: tenant, examId },
    });
    const percentile =
      totalSubmissions > 0
        ? Number(
            (
              ((totalSubmissions - higherScoreCount + 1) /
                (totalSubmissions + 1)) *
              100
            ).toFixed(2),
          )
        : 100.0;

    const submission = await this.prisma.examPaperSubmission.create({
      data: {
        tenantId: tenant,
        examId,
        userId,
        score: finalScore,
        totalMarks: exam.totalMarks,
        accuracyPct,
        timeTakenSec: timeTakenSec || 1200,
        rank: calculatedRank,
        percentile,
        status: 'COMPLETED',
        answersJson: answers || {},
      },
    });

    // Reward XP for exam completion
    try {
      await this.prisma.userGamification.updateMany({
        where: { userId },
        data: { xp: { increment: 100 } },
      });
    } catch {
      // Non-blocking gamification reward
    }

    return {
      submissionId: submission.id,
      score: submission.score,
      totalMarks: submission.totalMarks,
      accuracyPct: submission.accuracyPct,
      rank: submission.rank,
      percentile: submission.percentile,
      correctCount,
      wrongCount,
      unansweredCount: exam.questions.length - totalAnswered,
      message: 'Exam submitted & evaluated successfully!',
    };
  }
}
