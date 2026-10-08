import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LearningPathService } from './learning-path.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Learning Paths')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('learning-paths')
export class LearningPathController {
  constructor(private readonly learningPathService: LearningPathService) {}

  @Get()
  @ApiOperation({ summary: 'Get all structured learning paths (EAE style)' })
  async getPaths(@Request() req: any) {
    return this.learningPathService.getLearningPaths(req.user.tenantId);
  }

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR')
  @ApiOperation({ summary: 'Create a new learning path (Admin / Instructor)' })
  async createPath(
    @Request() req: any,
    @Body()
    body: {
      title: string;
      description?: string;
      price?: number;
      thumbnailUrl?: string;
      courseIds?: string[];
    },
  ) {
    return this.learningPathService.createLearningPath(req.user.tenantId, body);
  }

  @Get('my-enrollments')
  @ApiOperation({ summary: 'Get learning paths the student is enrolled in' })
  async getMyEnrollments(@Request() req: any) {
    return this.learningPathService.getStudentEnrollments(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific learning path details' })
  async getPathDetails(@Request() req: any, @Param('id') id: string) {
    return this.learningPathService.getLearningPath(req.user.tenantId, id);
  }

  @Put(':id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR')
  @ApiOperation({ summary: 'Update an existing learning path' })
  async updatePath(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.learningPathService.updateLearningPath(
      req.user.tenantId,
      id,
      body,
    );
  }

  @Delete(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete a learning path (Admin only)' })
  async deletePath(@Request() req: any, @Param('id') id: string) {
    return this.learningPathService.deleteLearningPath(req.user.tenantId, id);
  }

  @Post(':id/enroll')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enroll student into a learning path' })
  async enroll(@Request() req: any, @Param('id') id: string) {
    return this.learningPathService.enroll(req.user.tenantId, req.user.sub, id);
  }

  @Post('seed-demo')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Seed a demo learning path (Admin only)' })
  async seedDemo(@Request() req: any) {
    return this.learningPathService.seedDemoPaths(req.user.tenantId);
  }
}
