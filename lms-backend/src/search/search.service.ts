import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface SearchResultItem {
  id: string;
  type: 'COURSE' | 'LESSON' | 'TEST' | 'USER' | 'ORGANIZATION' | 'CATEGORY' | 'MARKETPLACE';
  title: string;
  subtitle: string;
  url: string;
  badge: string;
  category?: string;
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(private readonly prisma: PrismaService) {}

  async globalSearch(tenantId: string, query: string, limit = 10): Promise<{ query: string; totalResults: number; results: SearchResultItem[] }> {
    const q = (query || '').trim();
    if (!q) {
      return { query: '', totalResults: 0, results: [] };
    }

    try {
      const [courses, lessons, testSeries, users, tenants] = await Promise.all([
        // 1. Search Courses
        this.prisma.course.findMany({
          where: {
            tenantId: tenantId || 'default',
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
            ],
          },
          take: 5,
        }),

        // 2. Search Lessons
        this.prisma.lesson.findMany({
          where: {
            title: { contains: q },
          },
          take: 5,
        }),


        // 3. Search Test Series
        this.prisma.testSeries.findMany({
          where: {
            tenantId: tenantId || 'default',
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
            ],
          },
          take: 5,
        }),

        // 4. Search Users (Students, Instructors, Admins)
        this.prisma.user.findMany({
          where: {
            tenantId: tenantId || 'default',
            OR: [
              { firstName: { contains: q } },
              { lastName: { contains: q } },
              { email: { contains: q } },
            ],
          },
          select: { id: true, firstName: true, lastName: true, email: true, role: true },
          take: 5,
        }),

        // 5. Search Organizations / Tenants
        this.prisma.tenant.findMany({
          where: {
            OR: [
              { name: { contains: q } },
              { slug: { contains: q } },
            ],
          },
          take: 5,
        }),
      ]);

      const results: SearchResultItem[] = [];

      // Map Courses
      courses.forEach((c: any) => {
        results.push({
          id: c.id,
          type: 'COURSE',
          title: c.title,
          subtitle: `Level: ${c.level || 'All Levels'} • Course Module`,
          url: `/student/marketplace/${c.id}`,
          badge: 'Course',
          category: 'Courses',
        });
      });

      // Map Lessons
      lessons.forEach((l: any) => {
        results.push({
          id: l.id,
          type: 'LESSON',
          title: l.title,
          subtitle: `Interactive Lesson • Duration: ${l.duration || 30} mins`,
          url: `/student/courses/c1/play`,
          badge: 'Lesson',
          category: 'Lessons',
        });
      });

      // Map Test Series
      testSeries.forEach((t: any) => {
        results.push({
          id: t.id,
          type: 'TEST',
          title: t.title,
          subtitle: `Assessment & Mock Test Series`,
          url: `/student/quizzes`,
          badge: 'Test',
          category: 'Assessments',
        });
      });

      // Map Users
      users.forEach((u: any) => {
        const name = `${u.firstName} ${u.lastName || ''}`.trim() || u.email;
        results.push({
          id: u.id,
          type: 'USER',
          title: name,
          subtitle: `${u.role} • ${u.email}`,
          url: u.role === 'STUDENT' ? `/instructor/students` : `/admin/users`,
          badge: u.role,
          category: 'Users',
        });
      });

      // Map Organizations / Tenants
      tenants.forEach((t: any) => {
        results.push({
          id: t.id,
          type: 'ORGANIZATION',
          title: t.name,
          subtitle: `Slug: ${t.slug || 'default'} • Enterprise LMS Organization`,
          url: `/tenant-management`,
          badge: 'Organization',
          category: 'Organizations',
        });
      });

      return {
        query: q,
        totalResults: results.length,
        results: results.slice(0, limit),
      };
    } catch (err: any) {
      this.logger.error(`Global search error for "${q}": ${err.message}`);
      return { query: q, totalResults: 0, results: [] };
    }
  }
}
