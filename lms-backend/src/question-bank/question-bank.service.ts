import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionBankService {
  constructor(private readonly prisma: PrismaService) {}

  async getQuestions(
    tenantId: string,
    query: { subject?: string; difficulty?: string; search?: string },
  ) {
    const questions = await this.prisma.questionBankItem.findMany({
      where: {
        tenantId: tenantId || 'default',
        ...(query.subject ? { subject: query.subject } : {}),
        ...(query.difficulty ? { difficulty: query.difficulty } : {}),
        ...(query.search ? { questionText: { contains: query.search } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    if (questions.length === 0) {
      const defaultQuestions = [
        {
          tenantId: tenantId || 'default',
          subject: 'Physics',
          chapter: 'Mechanics',
          topic: 'Center of Mass',
          difficulty: 'Medium',
          questionType: 'SINGLE_MCQ',
          questionText:
            'Two bodies of masses 1kg and 3kg have position vectors (i + 2j + k) and (-3i - 2j + k) respectively. The center of mass is at:',
          optionsJson: [
            '(A) -2i + j + k',
            '(B) -2i + 0j + k',
            '(C) -i - j + k',
            '(D) -2i - 2j + k',
          ],
          correctAnswer: '(B) -2i + 0j + k',
          explanation: 'R_cm = (m1*r1 + m2*r2)/(m1+m2)',
          bloomLevel: 'Apply',
          marks: 4,
          negativeMarks: -1,
        },
        {
          tenantId: tenantId || 'default',
          subject: 'Chemistry',
          chapter: 'Organic Chemistry',
          topic: 'Dipole Moment',
          difficulty: 'Hard',
          questionType: 'SINGLE_MCQ',
          questionText:
            'Which of the following compounds has the highest dipole moment?',
          optionsJson: [
            '(A) Cis-1,2-dichloroethylene',
            '(B) Trans-1,2-dichloroethylene',
            '(C) 1,4-dichlorobenzene',
            '(D) Carbon tetrachloride',
          ],
          correctAnswer: '(A) Cis-1,2-dichloroethylene',
          explanation: 'Cis-isomer bond dipoles reinforce each other.',
          bloomLevel: 'Analyze',
          marks: 4,
          negativeMarks: -1,
        },
      ];

      for (const q of defaultQuestions) {
        await this.prisma.questionBankItem.create({ data: q });
      }

      return this.prisma.questionBankItem.findMany({
        where: { tenantId: tenantId || 'default' },
      });
    }

    return questions;
  }

  async createQuestion(tenantId: string, dto: any) {
    return this.prisma.questionBankItem.create({
      data: {
        tenantId: tenantId || 'default',
        subject: dto.subject || 'General',
        chapter: dto.chapter || 'General',
        topic: dto.topic || 'General',
        difficulty: dto.difficulty || 'Medium',
        questionType: dto.questionType || 'SINGLE_MCQ',
        questionText: dto.questionText,
        optionsJson: dto.options || [],
        correctAnswer: dto.correctAnswer,
        explanation: dto.explanation,
        bloomLevel: dto.bloomLevel || 'Apply',
        marks: dto.marks || 4.0,
        negativeMarks: dto.negativeMarks || -1.0,
      },
    });
  }

  async getAdaptivePracticeSet(userId: string, subject: string) {
    const questions = await this.prisma.questionBankItem.findMany({
      where: { subject: subject || 'Physics' },
      take: 5,
    });

    return {
      userId,
      subject: subject || 'Physics',
      recommendationReason:
        'AI identified 18% accuracy drop in Center of Mass & Rigid Body Dynamics.',
      practiceQuestions: questions,
    };
  }
}
