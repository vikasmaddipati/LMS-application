import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionBankService {
  constructor(private readonly prisma: PrismaService) {}

  async createQuestion(tenantId: string, dto: any) {
    return this.prisma.question.create({
      data: {
        tenantId,
        examId: dto.examId || null,
        sectionId: dto.sectionId || null,
        type: dto.type || 'SINGLE_MCQ',
        questionText: dto.questionText || dto.prompt,
        passageText: dto.passageText || null,
        mediaUrl: dto.mediaUrl || null,
        options: dto.options || [],
        correctAnswer: dto.correctAnswer || null,
        positiveMarks: dto.positiveMarks || dto.marks || 4.0,
        negativeMarks: dto.negativeMarks || 1.0,
        explanation: dto.explanation || null,
      },
    });
  }

  async listQuestions(tenantId: string, query: { examId?: string; sectionId?: string; type?: string }) {
    const where: any = { tenantId };
    if (query.examId) where.examId = query.examId;
    if (query.sectionId) where.sectionId = query.sectionId;
    if (query.type) where.type = query.type;

    return this.prisma.question.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getQuestionById(tenantId: string, id: string) {
    const question = await this.prisma.question.findFirst({
      where: { id, tenantId },
    });
    if (!question) throw new NotFoundException('Question not found.');
    return question;
  }

  async deleteQuestion(tenantId: string, id: string) {
    await this.getQuestionById(tenantId, id);
    return this.prisma.question.delete({ where: { id } });
  }
}
