import { Controller, Post, Body, Get, Param, UseGuards, Req } from '@nestjs/common';
import { QuestionBankService } from './question-bank.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/questions')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'INSTRUCTOR')
export class QuestionBankController {
  constructor(private readonly qbService: QuestionBankService) {}

  @Post()
  async createQuestion(@Body() dto: any) {
    return this.qbService.createQuestion(dto);
  }

  @Get('section/:sectionId')
  async getQuestionsBySection(@Param('sectionId') sectionId: string) {
    return this.qbService.getQuestionsBySection(sectionId);
  }
}
