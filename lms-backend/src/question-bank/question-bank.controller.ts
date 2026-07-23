import {
  Controller, Get, Post, Delete, Body, Param, Query, Request, UseGuards
} from '@nestjs/common';
import { QuestionBankService } from './question-bank.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Question Bank')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('questions')
export class QuestionBankController {
  constructor(private readonly questionBankService: QuestionBankService) {}

  @Get()
  @ApiOperation({ summary: 'List questions with optional filters' })
  async listQuestions(@Request() req: any, @Query() query: any) {
    return this.questionBankService.listQuestions(req.user.tenantId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new question' })
  async createQuestion(@Request() req: any, @Body() dto: any) {
    return this.questionBankService.createQuestion(req.user.tenantId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get question details' })
  async getQuestion(@Request() req: any, @Param('id') id: string) {
    return this.questionBankService.getQuestionById(req.user.tenantId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a question' })
  async deleteQuestion(@Request() req: any, @Param('id') id: string) {
    return this.questionBankService.deleteQuestion(req.user.tenantId, id);
  }
}
