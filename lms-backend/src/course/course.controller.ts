import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CourseService } from './course.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @Roles('INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN')
  async createCourse(@Body() body: any, @Req() req: any) {
    const instructorId = req.user.sub;
    return this.courseService.createCourse(body, instructorId);
  }

  @Get(':id')
  async getCourse(@Param('id') id: string) {
    return this.courseService.getCourse(id);
  }

  @Post(':id/sections')
  @Roles('INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN')
  async createSection(@Param('id') courseId: string, @Body() body: any) {
    return this.courseService.addSection(courseId, body);
  }

  @Post(':courseId/sections/:sectionId/lessons')
  @Roles('INSTRUCTOR', 'ADMIN', 'SUPER_ADMIN')
  async createLesson(@Param('sectionId') sectionId: string, @Body() body: any) {
    return this.courseService.addLesson(sectionId, body);
  }
}
