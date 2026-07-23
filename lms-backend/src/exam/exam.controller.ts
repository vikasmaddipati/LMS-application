import {
  Controller, Get, Post, Put, Body, Param, Query, Request, UseGuards, HttpCode, HttpStatus
} from '@nestjs/common';
import { ExamService } from './exam.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Exams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('exams')
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Get()
  @ApiOperation({ summary: 'List exams for current tenant' })
  async listExams(@Request() req: any, @Query() query: any) {
    return this.examService.listExams(req.user.tenantId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new exam (Admin/Instructor)' })
  async createExam(@Request() req: any, @Body() dto: any) {
    return this.examService.createExam(req.user.tenantId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get exam details with questions' })
  async getExam(@Request() req: any, @Param('id') id: string) {
    return this.examService.getExamById(req.user.tenantId, id);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start/Resume an exam attempt' })
  async startAttempt(@Request() req: any, @Param('id') id: string) {
    return this.examService.startExamAttempt(req.user.tenantId, id, req.user.sub);
  }

  @Post('attempts/:attemptId/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync exam attempt progress/state' })
  async syncState(@Request() req: any, @Param('attemptId') attemptId: string, @Body() body: any) {
    return this.examService.syncExamState(attemptId, req.user.sub, body.state);
  }

  @Get('attempts/:attemptId/state')
  @ApiOperation({ summary: 'Get saved exam attempt state' })
  async getState(@Request() req: any, @Param('attemptId') attemptId: string) {
    return this.examService.getExamState(attemptId, req.user.sub);
  }

  @Post('attempts/:attemptId/submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit an exam attempt for auto-grading' })
  async submitExam(@Request() req: any, @Param('attemptId') attemptId: string, @Body() body: any) {
    return this.examService.submitExam(attemptId, req.user.sub, body.answers);
  }
}
