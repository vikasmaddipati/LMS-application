import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WebsiteBuilderService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertPage(tenantId: string, dto: any) {
    const slug = dto.slug || 'home';
    const existing = await this.prisma.websiteBuilderPage.findFirst({
      where: { tenantId: tenantId || 'default', slug },
    });

    if (existing) {
      return this.prisma.websiteBuilderPage.update({
        where: { id: existing.id },
        data: {
          title: dto.title || existing.title,
          layoutJson: dto.layoutJson || existing.layoutJson,
          metaTitle: dto.metaTitle || existing.metaTitle,
          isPublished: dto.isPublished !== undefined ? dto.isPublished : true,
        },
      });
    }

    return this.prisma.websiteBuilderPage.create({
      data: {
        tenantId: tenantId || 'default',
        title: dto.title || 'Official Institute Website',
        slug,
        layoutJson: dto.layoutJson || [
          {
            type: 'HERO',
            title: 'Empowering Next-Gen Learners',
            subtitle: 'Join 50,000+ Students Preparing for Competitive Exams',
          },
          { type: 'COURSES_GRID', count: 6 },
          { type: 'TESTIMONIALS', count: 4 },
        ],
        metaTitle: dto.metaTitle || 'Premier LMS & Coaching Academy',
        isPublished: true,
      },
    });
  }

  async getPages(tenantId: string) {
    const pages = await this.prisma.websiteBuilderPage.findMany({
      where: { tenantId: tenantId || 'default' },
    });

    if (pages.length === 0) {
      const defaultPage = await this.upsertPage(tenantId, {
        slug: 'home',
        title: 'Institute Homepage',
      });
      return [defaultPage];
    }

    return pages;
  }
}
