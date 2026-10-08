import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LearningPathService {
  constructor(private readonly prisma: PrismaService) {}

  async getLearningPaths(tenantId: string) {
    return this.prisma.learningPath.findMany({
      where: { tenantId: tenantId || 'default' },
      include: {
        learningPathCourses: {
          include: {
            course: true,
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }

  async getLearningPath(tenantId: string, pathId: string) {
    const path = await this.prisma.learningPath.findFirst({
      where: { id: pathId, tenantId: tenantId || 'default' },
      include: {
        learningPathCourses: {
          include: {
            course: true,
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!path) throw new NotFoundException('Learning path not found');
    return path;
  }

  async enroll(tenantId: string, userId: string, pathId: string) {
    const path = await this.prisma.learningPath.findFirst({
      where: { id: pathId, tenantId: tenantId || 'default' },
    });

    if (!path) throw new NotFoundException('Learning path not found');

    const existingEnrollment =
      await this.prisma.learningPathEnrollment.findFirst({
        where: { learningPathId: pathId, userId },
      });

    if (existingEnrollment) {
      return existingEnrollment;
    }

    return this.prisma.learningPathEnrollment.create({
      data: {
        learningPathId: pathId,
        userId,
      },
    });
  }

  async getStudentEnrollments(tenantId: string, userId: string) {
    return this.prisma.learningPathEnrollment.findMany({
      where: { userId },
      include: {
        learningPath: {
          include: {
            learningPathCourses: {
              include: {
                course: true,
              },
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
    });
  }

  // Admin Methods (Mocked creation for demonstration)
  async seedDemoPaths(tenantId: string) {
    const existing = await this.prisma.learningPath.findFirst({
      where: { tenantId: tenantId || 'default' },
    });
    if (existing) return { message: 'Paths already seeded' };

    // Find some existing courses to add to the path
    const courses = await this.prisma.course.findMany({
      where: { tenantId: tenantId || 'default' },
      take: 3,
    });

    if (courses.length === 0)
      return { message: 'No courses found to create a path' };

    const newPath = await this.prisma.learningPath.create({
      data: {
        tenantId: tenantId || 'default',
        title: 'Everything About Entrepreneurship (EAE)',
        slug: 'eae-' + Date.now(),
        description:
          'A comprehensive 3-step program to build, scale, and automate your startup. Master sales, marketing, and leadership from billionaire professors.',
        price: 19999,
        thumbnailUrl:
          'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2940&auto=format&fit=crop',
      },
    });

    for (let i = 0; i < courses.length; i++) {
      await this.prisma.learningPathCourse.create({
        data: {
          learningPathId: newPath.id,
          courseId: courses[i].id,
          orderIndex: i,
        },
      });
    }

    return { message: 'Demo path seeded', path: newPath };
  }

  async createLearningPath(
    tenantId: string,
    data: {
      title: string;
      description?: string;
      price?: number;
      thumbnailUrl?: string;
      courseIds?: string[];
    },
  ) {
    const tenant = tenantId || 'default';
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const path = await this.prisma.learningPath.create({
      data: {
        tenantId: tenant,
        title: data.title,
        slug,
        description: data.description,
        price: data.price ? Number(data.price) : null,
        thumbnailUrl: data.thumbnailUrl,
        isPublished: true,
      },
    });

    if (data.courseIds && data.courseIds.length > 0) {
      for (let i = 0; i < data.courseIds.length; i++) {
        await this.prisma.learningPathCourse.create({
          data: {
            learningPathId: path.id,
            courseId: data.courseIds[i],
            orderIndex: i,
          },
        });
      }
    }

    return this.getLearningPath(tenant, path.id);
  }

  async updateLearningPath(
    tenantId: string,
    pathId: string,
    data: {
      title?: string;
      description?: string;
      price?: number;
      thumbnailUrl?: string;
      isPublished?: boolean;
    },
  ) {
    const tenant = tenantId || 'default';
    await this.getLearningPath(tenant, pathId);

    return this.prisma.learningPath.update({
      where: { id: pathId },
      data: {
        title: data.title,
        description: data.description,
        price: data.price !== undefined ? Number(data.price) : undefined,
        thumbnailUrl: data.thumbnailUrl,
        isPublished: data.isPublished,
      },
    });
  }

  async deleteLearningPath(tenantId: string, pathId: string) {
    const tenant = tenantId || 'default';
    await this.getLearningPath(tenant, pathId);

    await this.prisma.learningPathCourse.deleteMany({
      where: { learningPathId: pathId },
    });
    await this.prisma.learningPathEnrollment.deleteMany({
      where: { learningPathId: pathId },
    });

    await this.prisma.learningPath.delete({
      where: { id: pathId },
    });

    return { status: 'success', message: 'Learning path deleted successfully.' };
  }
}
