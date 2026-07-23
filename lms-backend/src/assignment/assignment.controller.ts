import { Controller, Get, Post, Put, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AssignmentService } from './assignment.service';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Assignments')
@Controller('api/v1/assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  @Get('instructor')
  @Roles('INSTRUCTOR', 'ADMIN')
  @ApiOperation({ summary: 'Get all assignments and submissions for the instructor' })
  async getInstructorAssignments(@Req() req: any) {
    const tenantId = req.user.tenantId;
    const instructorId = req.user.userId;
    const assignments = await this.assignmentService.getAssignmentsByInstructor(tenantId, instructorId);
    return { status: 'success', data: assignments };
  }

  @Post()
  @Roles('INSTRUCTOR', 'ADMIN')
  @ApiOperation({ summary: 'Create a new assignment with rubrics' })
  async createAssignment(@Req() req: any, @Body() body: any) {
    const tenantId = req.user.tenantId;
    const assignment = await this.assignmentService.createAssignment(tenantId, body);
    return { status: 'success', data: assignment };
  }

  @Put('submissions/:id/grade')
  @Roles('INSTRUCTOR', 'ADMIN')
  @ApiOperation({ summary: 'Grade a student submission' })
  async gradeSubmission(@Param('id') id: string, @Body() body: any) {
    const submission = await this.assignmentService.gradeSubmission(id, body);
    return { status: 'success', data: submission };
  }
}
