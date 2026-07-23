import {
  Controller, Post, Get, Body, Param, Request, UseGuards, HttpCode, HttpStatus
} from '@nestjs/common';
import { AssignmentService } from './assignment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise Assignments & AI Evaluation Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assignment')
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new assignment with rubrics & late submission penalty settings' })
  async createAssignment(@Request() req: any, @Body() body: any) {
    return this.assignmentService.createAssignment(req.user.tenantId, body);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tenant assignments' })
  async getAllAssignments(@Request() req: any) {
    return this.assignmentService.getAllAssignments(req.user.tenantId);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get assignments by course ID' })
  async getAssignmentsByCourse(@Request() req: any, @Param('courseId') courseId: string) {
    return this.assignmentService.getAssignmentsByCourse(req.user.tenantId, courseId);
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit assignment (PDF, video, text) & auto-trigger AI Evaluation' })
  async submitAssignment(@Request() req: any, @Body() body: any) {
    return this.assignmentService.submitAssignment(req.user.tenantId, req.user.sub, body);
  }

  @Post('evaluate/:submissionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Trigger AI Rubric Evaluation & Plagiarism Scan' })
  async evaluateSubmission(@Param('submissionId') submissionId: string) {
    return this.assignmentService.evaluateSubmissionWithAI(submissionId);
  }

  @Get('submission/:submissionId')
  @ApiOperation({ summary: 'Get submission detail with full AI evaluation report' })
  async getSubmissionDetails(@Param('submissionId') submissionId: string) {
    return this.assignmentService.getSubmissionDetails(submissionId);
  }

  @Get('my-submissions')
  @ApiOperation({ summary: 'Get current student\'s assignment submissions' })
  async getStudentSubmissions(@Request() req: any) {
    return this.assignmentService.getStudentSubmissions(req.user.sub);
  }
}
