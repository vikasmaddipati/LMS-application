import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ExamService } from './exam.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/exams')
@UseGuards(JwtAuthGuard)
export class ExamController {
  constructor(private readonly examService: ExamService) {}

  @Post('attempts/:id/sync')
  async syncExamState(@Param('id') attemptId: string, @Body() state: any, @Req() req: any) {
    const userId = req.user.sub;
    return this.examService.syncExamState(attemptId, userId, state);
  }

  @Get('attempts/:id/state')
  async getExamState(@Param('id') attemptId: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.examService.getExamState(attemptId, userId);
  }

  @Post('attempts/:id/submit')
  async submitExam(@Param('id') attemptId: string, @Req() req: any) {
    const userId = req.user.sub;
    return this.examService.submitExam(attemptId, userId);
  }
}
