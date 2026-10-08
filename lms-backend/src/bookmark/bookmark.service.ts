import {
  Injectable,
  Logger,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BookmarkService {
  private readonly logger = new Logger(BookmarkService.name);

  constructor(private readonly prisma: PrismaService) {}

  async toggleBookmark(
    userId: string,
    resourceType: string,
    resourceId: string,
  ) {
    const existing = await this.prisma.bookmark.findUnique({
      where: {
        userId_resourceType_resourceId: {
          userId,
          resourceType,
          resourceId,
        },
      },
    });

    if (existing) {
      await this.prisma.bookmark.delete({ where: { id: existing.id } });
      return {
        status: 'success',
        message: 'Bookmark removed',
        bookmarked: false,
      };
    } else {
      await this.prisma.bookmark.create({
        data: {
          userId,
          resourceType,
          resourceId,
        },
      });
      return { status: 'success', message: 'Bookmark added', bookmarked: true };
    }
  }

  async getBookmarks(userId: string, resourceType?: string) {
    const where: any = { userId };
    if (resourceType) {
      where.resourceType = resourceType;
    }

    const bookmarks = await this.prisma.bookmark.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Enrich bookmarks with resource data
    const enrichedBookmarks = await Promise.all(
      bookmarks.map(async (bookmark) => {
        let resourceData = null;
        try {
          if (bookmark.resourceType === 'COURSE') {
            resourceData = await this.prisma.course.findUnique({
              where: { id: bookmark.resourceId },
              select: {
                id: true,
                title: true,
                slug: true,
                thumbnailUrl: true,
                description: true,
              },
            });
          } else if (bookmark.resourceType === 'LEARNING_PATH') {
            resourceData = await this.prisma.learningPath.findUnique({
              where: { id: bookmark.resourceId },
              select: {
                id: true,
                title: true,
                slug: true,
                thumbnailUrl: true,
                description: true,
              },
            });
          } else if (bookmark.resourceType === 'WEBINAR') {
            resourceData = await this.prisma.webinar.findUnique({
              where: { id: bookmark.resourceId },
              select: {
                id: true,
                title: true,
                slug: true,
                scheduledDate: true,
                description: true,
              },
            });
          }
        } catch (err) {
          this.logger.warn(
            `Failed to enrich bookmark for resource ${bookmark.resourceId}`,
          );
        }

        return {
          ...bookmark,
          resource: resourceData,
        };
      }),
    );

    return enrichedBookmarks.filter((b) => b.resource != null);
  }

  async checkBookmark(
    userId: string,
    resourceType: string,
    resourceId: string,
  ) {
    const existing = await this.prisma.bookmark.findUnique({
      where: {
        userId_resourceType_resourceId: {
          userId,
          resourceType,
          resourceId,
        },
      },
    });
    return { bookmarked: !!existing };
  }
}
