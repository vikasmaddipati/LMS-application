import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateLessonDto, UpdateLessonDto, CreateModuleDto, UpdateModuleDto } from './dto/create-lesson.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(private readonly prisma: PrismaService) {}

  async createCourse(tenantId: string, instructorId: string, dto: CreateCourseDto) {
    const existing = await this.prisma.course.findUnique({
      where: {
        tenantId_slug: { tenantId, slug: dto.slug }
      }
    });
    if (existing) throw new ConflictException('Course slug already exists.');

    return this.prisma.course.create({
      data: {
        tenantId,
        instructorId,
        title: dto.title,
        slug: dto.slug,
        description: dto.description,
        price: dto.price,
        thumbnailUrl: dto.thumbnailUrl,
        status: 'DRAFT',
        sections: {
          create: {
            title: 'Introduction',
            orderIndex: 0
          }
        }
      },
      include: { sections: true }
    });
  }

  async listCourses(tenantId: string, query: { page?: number, limit?: number, search?: string, status?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };
    
    if (query.status) {
      where.status = query.status;
    } else {
      where.status = { not: 'ARCHIVED' };
    }

    if (query.search) {
      where.title = { contains: query.search };
    }

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          instructor: {
            select: { id: true, firstName: true, lastName: true }
          },
          _count: {
            select: { enrollments: true, sections: true }
          }
        }
      }),
      this.prisma.course.count({ where })
    ]);

    return {
      data: courses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getCourseById(tenantId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, tenantId },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true } },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' }
            }
          }
        }
      }
    });

    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async updateCourse(tenantId: string, courseId: string, dto: UpdateCourseDto) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    if (dto.slug && dto.slug !== course.slug) {
      const existing = await this.prisma.course.findUnique({
        where: { tenantId_slug: { tenantId, slug: dto.slug } }
      });
      if (existing) throw new ConflictException('Course slug already exists.');
    }

    return this.prisma.course.update({
      where: { id: courseId },
      data: {
        title: dto.title,
        slug: dto.slug,
        description: dto.description,
        price: dto.price,
        thumbnailUrl: dto.thumbnailUrl
      }
    });
  }

  async publishCourse(tenantId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    return this.prisma.course.update({
      where: { id: courseId },
      data: { status: 'PUBLISHED' }
    });
  }

  async unpublishCourse(tenantId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    return this.prisma.course.update({
      where: { id: courseId },
      data: { status: 'DRAFT' }
    });
  }

  async deleteCourse(tenantId: string, courseId: string) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    // Archive it
    return this.prisma.course.update({
      where: { id: courseId },
      data: { status: 'ARCHIVED' }
    });
  }

  // --- Modules (Sections) ---

  async createModule(tenantId: string, courseId: string, dto: CreateModuleDto) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    const lastSection = await this.prisma.section.findFirst({
      where: { courseId },
      orderBy: { orderIndex: 'desc' }
    });
    
    const newOrder = lastSection ? lastSection.orderIndex + 1 : 0;

    return this.prisma.section.create({
      data: {
        courseId,
        title: dto.title,
        orderIndex: newOrder
      }
    });
  }

  async reorderModules(tenantId: string, courseId: string, orderedIds: string[]) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    const updates = orderedIds.map((id, index) =>
      this.prisma.section.update({
        where: { id },
        data: { orderIndex: index }
      })
    );

    return this.prisma.$transaction(updates);
  }

  async updateModule(tenantId: string, courseId: string, moduleId: string, dto: UpdateModuleDto) {
    const section = await this.prisma.section.findFirst({
      where: { id: moduleId, courseId, course: { tenantId } }
    });
    if (!section) throw new NotFoundException('Module not found');

    return this.prisma.section.update({
      where: { id: moduleId },
      data: { title: dto.title }
    });
  }

  async deleteModule(tenantId: string, courseId: string, moduleId: string) {
    const section = await this.prisma.section.findFirst({
      where: { id: moduleId, courseId, course: { tenantId } }
    });
    if (!section) throw new NotFoundException('Module not found');

    return this.prisma.section.delete({
      where: { id: moduleId }
    });
  }

  // --- Lessons ---

  async createLesson(tenantId: string, courseId: string, moduleId: string, dto: CreateLessonDto) {
    const section = await this.prisma.section.findFirst({
      where: { id: moduleId, courseId, course: { tenantId } }
    });
    if (!section) throw new NotFoundException('Module not found');

    const lastLesson = await this.prisma.lesson.findFirst({
      where: { sectionId: moduleId },
      orderBy: { orderIndex: 'desc' }
    });

    const newOrder = lastLesson ? lastLesson.orderIndex + 1 : 0;

    return this.prisma.lesson.create({
      data: {
        sectionId: moduleId,
        title: dto.title,
        isFreePreview: dto.isFreePreview || false,
        videoUrl: dto.videoUrl,
        durationSeconds: dto.durationSeconds || 0,
        orderIndex: newOrder
      }
    });
  }

  async updateLesson(tenantId: string, courseId: string, moduleId: string, lessonId: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, sectionId: moduleId, section: { courseId, course: { tenantId } } }
    });
    if (!lesson) throw new NotFoundException('Lesson not found');

    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: dto.title,
        isFreePreview: dto.isFreePreview,
        videoUrl: dto.videoUrl,
        durationSeconds: dto.durationSeconds
      }
    });
  }

  async reorderLessons(tenantId: string, courseId: string, moduleId: string, orderedIds: string[]) {
    const section = await this.prisma.section.findFirst({
      where: { id: moduleId, courseId, course: { tenantId } }
    });
    if (!section) throw new NotFoundException('Module not found');

    const updates = orderedIds.map((id, index) =>
      this.prisma.lesson.update({
        where: { id },
        data: { orderIndex: index }
      })
    );

    return this.prisma.$transaction(updates);
  }

  async deleteLesson(tenantId: string, courseId: string, moduleId: string, lessonId: string) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, sectionId: moduleId, section: { courseId, course: { tenantId } } }
    });
    if (!lesson) throw new NotFoundException('Lesson not found');

    return this.prisma.lesson.delete({
      where: { id: lessonId }
    });
  }

  // --- Enrollment ---

  async enrollStudent(tenantId: string, courseId: string, studentId: string) {
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId } });
    if (!course) throw new NotFoundException('Course not found');

    const user = await this.prisma.user.findFirst({ where: { id: studentId, tenantId } });
    if (!user) throw new NotFoundException('Student not found');

    const existing = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: studentId, courseId } }
    });

    if (existing) return existing;

    return this.prisma.enrollment.create({
      data: {
        userId: studentId,
        courseId,
        progressPct: 0
      }
    });
  }

  async getEnrollments(tenantId: string, courseId: string) {
    return this.prisma.enrollment.findMany({
      where: { courseId, course: { tenantId } },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } }
      },
      orderBy: { enrolledAt: 'desc' }
    });
  }

  async getStudentEnrollments(tenantId: string, studentId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId: studentId, course: { tenantId } },
      include: {
        course: { select: { id: true, title: true, slug: true, thumbnailUrl: true } }
      },
      orderBy: { enrolledAt: 'desc' }
    });
  }

  // --- Progress ---
  
  async updateProgress(tenantId: string, studentId: string, lessonId: string, progressData: any) {
    const lesson = await this.prisma.lesson.findFirst({
      where: { id: lessonId, section: { course: { tenantId } } },
      include: { section: { include: { course: true } } }
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    
    const courseId = lesson.section.course.id;

    // We can implement video tracking in VideoInteractionEvent
    if (progressData.eventType) {
      await this.prisma.videoInteractionEvent.create({
        data: {
          tenantId,
          userId: studentId,
          lessonId,
          timestampSec: progressData.timestampSec || 0,
          eventType: progressData.eventType
        }
      });
    }

    // Recalculate progress: dummy logic for now
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: studentId, courseId } }
    });

    if (enrollment) {
      const newPct = Math.min(Number(enrollment.progressPct) + 5, 100);
      await this.prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { progressPct: newPct }
      });
    }

    return { status: 'success' };
  }

  async getCourseProgress(tenantId: string, studentId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: studentId, courseId } }
    });

    if (!enrollment || enrollment.courseId !== courseId) {
      throw new NotFoundException('Enrollment not found');
    }

    // verify tenant matches
    const course = await this.prisma.course.findFirst({ where: { id: courseId, tenantId }});
    if (!course) throw new NotFoundException('Course not found');

    return { progressPct: enrollment.progressPct };
  }
}
