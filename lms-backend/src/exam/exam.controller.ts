import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ExamService } from './exam.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise Assessment Test Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller(['exams', 'exam'])
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Get()
  @ApiOperation({ summary: 'List all available exams and mock test papers' })
  async listExams(@Request() req: any) {
    return this.examService.listExams(req.user.tenantId);
  }

  @Post()
  @ApiOperation({ summary: 'Create new exam test paper with questions' })
  async createExam(@Request() req: any, @Body() dto: any) {
    return this.examService.createExam(req.user.tenantId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get exam paper details with sections & questions' })
  async getExamById(@Param('id') id: string) {
    return this.examService.getExamById(id);
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Submit exam, calculate negative marks, rank, and percentile',
  })
  async submitExam(
    @Request() req: any,
    @Param('id') id: string,
    @Body('answers') answers: any,
    @Body('timeTakenSec') timeTakenSec: number,
  ) {
    return this.examService.submitExam(
      req.user.tenantId,
      id,
      req.user.sub,
      answers || {},
      timeTakenSec || 1200,
    );
  }
}
