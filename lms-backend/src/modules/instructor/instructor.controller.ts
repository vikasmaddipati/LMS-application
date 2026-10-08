// @ts-nocheck
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { Roles } from '../../decorators/roles.decorator';
import { InstructorService } from './instructor.service';

@Controller('instructor')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('INSTRUCTOR', 'SUPER_ADMIN')
export class InstructorController {
  constructor(private readonly instructorService: InstructorService) {}

  @Get('dashboard/stats')
  async getDashboardStats(@Request() req) {
    return this.instructorService.getStats(req.user.tenantId, req.user.userId);
  }

  @Get('payouts')
  async getPayoutHistory(@Request() req) {
    return this.instructorService.getPayouts(
      req.user.tenantId,
      req.user.userId,
    );
  }

  @Post('assignments/:id/grade')
  async gradeSubmission(
    @Param('id') submissionId: string,
    @Body()
    body: {
      score: number;
      teacherNote: string;
      rubricScores: Record<string, number>;
    },
  ) {
    return this.instructorService.gradeAssignment(submissionId, body);
  }
}
