import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import {
  CreateModuleDto,
  UpdateModuleDto,
  CreateLessonDto,
  UpdateLessonDto,
} from './dto/create-lesson.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Courses')
@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Get()
  @ApiOperation({ summary: 'List all courses for tenant' })
  async listCourses(@Req() req: any, @Query() query: any) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.listCourses(tenantId, query);
    return {
      status: 'success',
      data: result?.data || result || [],
      total: result?.total,
      page: result?.page,
      limit: result?.limit,
      totalPages: result?.totalPages,
    };
  }

  @Get('instructor-courses')
  @ApiOperation({ summary: 'List courses taught by current instructor' })
  async getInstructorCourses(@Req() req: any) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.listCourses(tenantId, {});
    return result?.data || result || [];
  }

  @Post()
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a new course' })
  async createCourse(@Req() req: any, @Body() dto: CreateCourseDto) {
    const tenantId = req.user.tenantId;
    const instructorId = req.user.sub;
    const result = await this.courseService.createCourse(
      tenantId,
      instructorId,
      dto,
    );
    return { status: 'success', data: result };
  }

  @Get('my-enrollments')
  @ApiOperation({ summary: 'Get current user enrollments' })
  async getMyEnrollments(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const studentId = req.user?.sub || req.user?.userId;
    const result = await this.courseService.getStudentEnrollments(
      tenantId,
      studentId,
    );
    return { status: 'success', data: result };
  }

  @Get('my-courses')
  @ApiOperation({ summary: 'Get current user enrolled courses' })
  async getMyCourses(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const studentId = req.user?.sub || req.user?.userId;
    const result = await this.courseService.getStudentEnrollments(
      tenantId,
      studentId,
    );
    return result;
  }

  @Get('instructor/students')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get students enrolled in instructor courses' })
  async getInstructorStudents(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub || req.user?.userId;
    return this.courseService.getInstructorStudents(tenantId, instructorId);
  }

  @Get('instructor/my-students')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({
    summary: 'Get instructor enrolled students (My Students API)',
  })
  async getMyStudents(@Req() req: any) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub || req.user?.userId;
    return this.courseService.getInstructorStudents(tenantId, instructorId);
  }

  @Get('instructor/course/:courseId/students')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get students enrolled in a specific course' })
  async getCourseStudents(
    @Req() req: any,
    @Param('courseId') courseId: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub || req.user?.userId;
    return this.courseService.getCourseStudents(
      tenantId,
      instructorId,
      courseId,
    );
  }

  @Get('instructor/student/:studentId')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({
    summary: 'Get enrolled student profile with course progress details',
  })
  async getStudentDetails(
    @Req() req: any,
    @Param('studentId') studentId: string,
  ) {
    const tenantId = req.user?.tenantId || 'default';
    const instructorId = req.user?.sub || req.user?.userId;
    return this.courseService.getInstructorStudentDetails(
      tenantId,
      instructorId,
      studentId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course details' })
  async getCourseById(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.getCourseById(tenantId, id);
    return { status: 'success', data: result };
  }

  @Get(':id/full')
  @ApiOperation({
    summary: 'Get full course with complete nested curriculum and metrics',
  })
  async getCourseWithFullCurriculum(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.getCourseWithFullCurriculum(
      tenantId,
      id,
    );
    return { status: 'success', data: result };
  }

  @Put(':id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update course' })
  async updateCourse(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateCourseDto,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.updateCourse(tenantId, id, dto);
    return { status: 'success', data: result };
  }

  @Post(':id/publish')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Publish course' })
  async publishCourse(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.publishCourse(tenantId, id);
    return { status: 'success', data: result };
  }

  @Post(':id/unpublish')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Unpublish course' })
  async unpublishCourse(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.unpublishCourse(tenantId, id);
    return { status: 'success', data: result };
  }

  @Delete(':id')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Soft delete course' })
  async deleteCourse(@Req() req: any, @Param('id') id: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.deleteCourse(tenantId, id);
    return { status: 'success', data: result };
  }

  // --- Modules ---

  @Post(':id/modules')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Add module to course' })
  async createModule(
    @Req() req: any,
    @Param('id') courseId: string,
    @Body() dto: CreateModuleDto,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.createModule(
      tenantId,
      courseId,
      dto,
    );
    return { status: 'success', data: result };
  }

  @Put(':id/modules/:moduleId')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update module' })
  async updateModule(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Body() dto: UpdateModuleDto,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.updateModule(
      tenantId,
      courseId,
      moduleId,
      dto,
    );
    return { status: 'success', data: result };
  }

  @Delete(':id/modules/:moduleId')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete module' })
  async deleteModule(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.deleteModule(
      tenantId,
      courseId,
      moduleId,
    );
    return { status: 'success', data: result };
  }

  @Put(':id/modules-reorder')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Reorder modules' })
  async reorderModules(
    @Req() req: any,
    @Param('id') courseId: string,
    @Body() body: { orderedIds: string[] },
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.reorderModules(
      tenantId,
      courseId,
      body.orderedIds,
    );
    return { status: 'success', data: result };
  }

  // --- Lessons ---

  @Post(':id/modules/:moduleId/lessons')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Add lesson to module' })
  async createLesson(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Body() dto: CreateLessonDto,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.createLesson(
      tenantId,
      courseId,
      moduleId,
      dto,
    );
    return { status: 'success', data: result };
  }

  @Put(':id/modules/:moduleId/lessons/:lessonId')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update lesson' })
  async updateLesson(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Param('lessonId') lessonId: string,
    @Body() dto: UpdateLessonDto,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.updateLesson(
      tenantId,
      courseId,
      moduleId,
      lessonId,
      dto,
    );
    return { status: 'success', data: result };
  }

  @Delete(':id/modules/:moduleId/lessons/:lessonId')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete lesson' })
  async deleteLesson(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Param('lessonId') lessonId: string,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.deleteLesson(
      tenantId,
      courseId,
      moduleId,
      lessonId,
    );
    return { status: 'success', data: result };
  }

  @Put(':id/modules/:moduleId/lessons-reorder')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Reorder lessons' })
  async reorderLessons(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Body() body: { orderedIds: string[] },
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.reorderLessons(
      tenantId,
      courseId,
      moduleId,
      body.orderedIds,
    );
    return { status: 'success', data: result };
  }

  // --- Enrollment ---

  @Post(':id/enroll')
  @ApiOperation({ summary: 'Enroll current user in course' })
  async enrollStudent(@Req() req: any, @Param('id') courseId: string) {
    const tenantId = req.user.tenantId;
    const studentId = req.user.sub;
    const result = await this.courseService.enrollStudent(
      tenantId,
      courseId,
      studentId,
    );
    return { status: 'success', data: result };
  }

  @Get(':id/enrollments')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get course enrollments' })
  async getEnrollments(@Req() req: any, @Param('id') courseId: string) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.getEnrollments(tenantId, courseId);
    return { status: 'success', data: result };
  }

  // --- Progress ---

  @Get(':id/progress')
  @ApiOperation({ summary: 'Get user progress for course' })
  async getCourseProgress(@Req() req: any, @Param('id') courseId: string) {
    const tenantId = req.user.tenantId;
    const studentId = req.user.sub;
    const result = await this.courseService.getCourseProgress(
      tenantId,
      studentId,
      courseId,
    );
    return { status: 'success', data: result };
  }

  @Post('lessons/:lessonId/progress')
  @ApiOperation({ summary: 'Record lesson progress' })
  async recordLessonProgress(
    @Req() req: any,
    @Param('lessonId') lessonId: string,
    @Body() progressData: any,
  ) {
    const tenantId = req.user.tenantId;
    const studentId = req.user.sub;
    return this.courseService.updateProgress(
      tenantId,
      studentId,
      lessonId,
      progressData,
    );
  }

  @Put(':id/progress/:lessonId')
  @ApiOperation({ summary: 'Update lesson progress' })
  async updateProgress(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('lessonId') lessonId: string,
    @Body() progressData: any,
  ) {
    const tenantId = req.user.tenantId;
    const studentId = req.user.sub;
    const result = await this.courseService.updateProgress(
      tenantId,
      studentId,
      lessonId,
      progressData,
    );
    return { status: 'success', data: result };
  }

  @Post(':id/modules/:moduleId/duplicate')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Duplicate module with all nested lessons' })
  async duplicateModule(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.duplicateModule(
      tenantId,
      courseId,
      moduleId,
    );
    return { status: 'success', data: result };
  }

  @Post(':id/modules/:moduleId/lessons/:lessonId/duplicate')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Duplicate lesson' })
  async duplicateLesson(
    @Req() req: any,
    @Param('id') courseId: string,
    @Param('moduleId') moduleId: string,
    @Param('lessonId') lessonId: string,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.duplicateLesson(
      tenantId,
      courseId,
      moduleId,
      lessonId,
    );
    return { status: 'success', data: result };
  }

  @Post(':id/validate-publish')
  @Roles('INSTRUCTOR', 'TEACHER', 'ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Validate course requirements and publish' })
  async validateAndPublishCourse(
    @Req() req: any,
    @Param('id') courseId: string,
  ) {
    const tenantId = req.user.tenantId;
    const result = await this.courseService.validateAndPublishCourse(
      tenantId,
      courseId,
    );
    return { status: 'success', data: result };
  }
}
