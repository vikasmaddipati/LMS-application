import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CourseService {
  constructor(private readonly prisma: PrismaService) {}

  async createCourse(dto: any, instructorId: string) {
    return this.prisma.extended.course.create({
      data: {
        title: dto.title,
        slug: dto.title.toLowerCase().replace(/ /g, '-'),
        description: dto.description,
        price: dto.price,
        instructorId: instructorId,
        status: 'DRAFT',
      }
    });
  }

  async getCourse(courseId: string) {
    const course = await this.prisma.extended.course.findUnique({
      where: { id: courseId },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: { lessons: { orderBy: { orderIndex: 'asc' } } }
        }
      }
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  async addSection(courseId: string, dto: any) {
    // Tenant context automatically isolates to current tenant
    const course = await this.prisma.extended.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return this.prisma.extended.section.create({
      data: {
        courseId,
        title: dto.title,
        orderIndex: dto.orderIndex,
      }
    });
  }

  async addLesson(sectionId: string, dto: any) {
    const section = await this.prisma.extended.section.findUnique({
      where: { id: sectionId }
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    return this.prisma.extended.lesson.create({
      data: {
        sectionId,
        title: dto.title,
        isFreePreview: dto.isFreePreview || false,
        orderIndex: dto.orderIndex,
        durationSeconds: dto.durationSeconds || 0,
      }
    });
  }
}
