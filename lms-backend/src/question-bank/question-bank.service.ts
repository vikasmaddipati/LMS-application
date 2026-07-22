import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionBankService {
  constructor(private readonly prisma: PrismaService) {}

  async createQuestion(dto: any) {
    // Requires question type, section, prompt, options
    return this.prisma.extended.question.create({
      data: {
        sectionId: dto.sectionId,
        type: dto.type,
        prompt: dto.prompt,
        mediaUrl: dto.mediaUrl,
        passageText: dto.passageText,
        marks: dto.marks,
        negativeMarks: dto.negativeMarks,
        explanation: dto.explanation,
        options: {
          create: dto.options.map((opt: any) => ({
            optionText: opt.optionText,
            isCorrect: opt.isCorrect,
          }))
        }
      }
    });
  }

  async getQuestionsBySection(sectionId: string) {
    return this.prisma.extended.question.findMany({
      where: { sectionId },
      include: {
        options: true,
      }
    });
  }
}
