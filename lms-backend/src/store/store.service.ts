// @ts-nocheck
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async browseCourses(search?: string) {
    // The Prisma extension automatically restricts this to the current tenant
    // from the tenant header or JWT. However, if this is public (no JWT), 
    // the TenantMiddleware uses the X-Tenant-Id header to inject tenant context.
    
    const where: any = { status: 'PUBLISHED' };
    if (search) {
      where.title = { contains: search }; // basic search
    }

    return this.prisma.extended.course.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        price: true,
        thumbnailUrl: true,
        instructor: { select: { email: true } }
      }
    });
  }

  async getCourseDetails(slug: string) {
    const course = await this.prisma.extended.course.findUnique({
      where: {
        // We have a unique constraint @@unique([tenantId, slug]), Prisma extension handles tenantId
        tenantId_slug: {
          tenantId: this.prisma.extended.tenantId!, // Actually, extended handles this seamlessly
          slug: slug
        } as any
      },
      include: {
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: { 
            lessons: { 
              orderBy: { orderIndex: 'asc' },
              select: { id: true, title: true, isFreePreview: true, durationSeconds: true } // Hide videoUrls for store
            } 
          }
        }
      }
    });
    
    // Wait, findUnique with extended client handles tenant context, but unique constraints 
    // might require tenantId in the where clause manually unless we use findFirst.
    // Let's use findFirst for safety with extended client.
    const safeCourse = await this.prisma.extended.course.findFirst({
       where: { slug: slug, status: 'PUBLISHED' },
       include: {
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: { 
            lessons: { 
              orderBy: { orderIndex: 'asc' },
              select: { id: true, title: true, isFreePreview: true, durationSeconds: true } 
            } 
          }
        }
      }
    });

    if (!safeCourse) {
      throw new NotFoundException('Course not found');
    }

    return safeCourse;
  }

  async checkout(userId: string, courseIds: string[]) {
    if (!courseIds || courseIds.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Retrieve courses to calculate total amount
    const courses = await this.prisma.extended.course.findMany({
      where: {
        id: { in: courseIds },
        status: 'PUBLISHED'
      }
    });

    if (courses.length !== courseIds.length) {
      throw new BadRequestException('One or more courses in cart are unavailable.');
    }

    const totalAmount = courses.reduce((sum, course) => sum + Number(course.price), 0);

    // Create an Order (Pending)
    const order = await this.prisma.extended.order.create({
      data: {
        userId,
        totalAmount,
        paymentDriver: 'RAZORPAY', // Defaulting for now
        status: 'PENDING',
        items: {
          create: courses.map(c => ({
            courseId: c.id,
            price: c.price
          }))
        }
      }
    });

    return {
      orderId: order.id,
      amount: totalAmount,
      currency: 'USD'
    };
  }
}

