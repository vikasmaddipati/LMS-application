import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WebsiteBuilderService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertLandingPage(dto: any) {
    // Basic upsert logic
    const existing = await this.prisma.extended.landingPage.findFirst({
      where: { slug: dto.slug }
    });

    if (existing) {
      return this.prisma.extended.landingPage.update({
        where: { id: existing.id },
        data: {
          title: dto.title,
          layoutJson: dto.layoutJson,
          isPublished: dto.isPublished
        }
      });
    } else {
      return this.prisma.extended.landingPage.create({
        data: {
          title: dto.title,
          slug: dto.slug,
          layoutJson: dto.layoutJson,
          isPublished: dto.isPublished
        }
      });
    }
  }

  async getLandingPageBySlug(slug: string) {
    const page = await this.prisma.extended.landingPage.findFirst({
      where: { slug, isPublished: true }
    });

    if (!page) {
      throw new NotFoundException('Page not found or not published');
    }

    return page;
  }
}
