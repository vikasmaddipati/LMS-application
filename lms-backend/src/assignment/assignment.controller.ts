import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AssignmentService } from './assignment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Assignments & Homework Modules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assignment')
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Instructor creates a new Engineering Assignment' })
  async createAssignment(@Request() req: any, @Body() dto: any) {
    return this.assignmentService.createAssignment(req.user.tenantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all Engineering Assignments' })
  async getAllAssignments(@Request() req: any) {
    return this.assignmentService.getAllAssignments(req.user.tenantId);
  }

  @Get('instructor')
  @ApiOperation({ summary: 'Get instructor submissions inbox' })
  async getInstructorSubmissions(@Request() req: any) {
    return this.assignmentService.getInstructorSubmissions(req.user.tenantId);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get assignments by course ID' })
  async getAssignmentsByCourse(
    @Request() req: any,
    @Param('courseId') courseId: string,
  ) {
    return this.assignmentService.getAssignmentsByCourse(
      req.user.tenantId,
      courseId,
    );
  }

  @Put(':id')
  @ApiOperation({ summary: 'Instructor edits an existing assignment' })
  async updateAssignment(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.assignmentService.updateAssignment(req.user.tenantId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Instructor deletes an assignment' })
  async deleteAssignment(@Request() req: any, @Param('id') id: string) {
    return this.assignmentService.deleteAssignment(req.user.tenantId, id);
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Student submits an assignment' })
  async submitAssignment(
    @Request() req: any,
    @Body()
    dto: {
      assignmentId: string;
      fileUrl?: string;
      fileType?: string;
      submissionText?: string;
    },
  ) {
    return this.assignmentService.submitAssignment(
      req.user.tenantId,
      req.user.sub,
      dto,
    );
  }

  @Get('my-submissions')
  @ApiOperation({ summary: 'Student retrieves their past submissions' })
  async getMySubmissions(@Request() req: any) {
    return this.assignmentService.getMySubmissions(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Put('submissions/:id/grade')
  @ApiOperation({
    summary: 'Instructor grades a student submission with score & feedback',
  })
  async gradeSubmission(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: { gradedScore: number; teacherNote?: string },
  ) {
    return this.assignmentService.gradeSubmission(
      req.user.tenantId,
      id,
      dto.gradedScore,
      dto.teacherNote,
    );
  }
}

// Alias Controller mapping plural route `/assignments`
@ApiTags('Assignments & Homework Modules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('assignments')
export class AssignmentsPluralController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Get()
  async getAllAssignments(@Request() req: any) {
    return this.assignmentService.getAllAssignments(req.user.tenantId);
  }

  @Get('instructor')
  async getInstructorSubmissions(@Request() req: any) {
    return this.assignmentService.getInstructorSubmissions(req.user.tenantId);
  }

  @Put('submissions/:id/grade')
  async gradeSubmission(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: { gradedScore: number; teacherNote?: string },
  ) {
    return this.assignmentService.gradeSubmission(
      req.user.tenantId,
      id,
      dto.gradedScore,
      dto.teacherNote,
    );
  }
}
