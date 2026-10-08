import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3StorageService } from './storage.service';

export interface HlsPlaybackStream {
  streamUrl: string;
  isFreePreview: boolean;
  drmProtected: boolean;
  lessonId: string;
}

@Injectable()
export class HlsDeliveryService {
  private readonly logger = new Logger(HlsDeliveryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: S3StorageService,
  ) {}

  /**
   * Verifies tenant boundary and student enrollment before granting access to HLS master playlist.
   */
  async getPlaybackStream(
    lessonId: string,
    userId: string,
    tenantId: string,
  ): Promise<HlsPlaybackStream> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: { userId },
                },
              },
            },
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found.');
    }

    const course = lesson.section.course;
    if (course.tenantId && course.tenantId !== tenantId) {
      this.logger.warn(`Tenant isolation violation attempt: user tenant ${tenantId} requested lesson from course tenant ${course.tenantId}`);
      throw new UnauthorizedException('Cross-tenant media access is strictly prohibited.');
    }

    const isEnrolled = course.enrollments.length > 0;
    if (!isEnrolled && !lesson.isFreePreview) {
      this.logger.warn(`Unauthorized video access attempt: user ${userId} not enrolled in course ${course.id}`);
      throw new UnauthorizedException('Enrollment required to access this course video.');
    }

    if (!lesson.videoUrl) {
      throw new NotFoundException('Video stream has not been processed for this lesson.');
    }

    // If videoUrl is an S3 path key under tenant, generate a time-limited signed URL
    let deliveryUrl = lesson.videoUrl;
    if (deliveryUrl.startsWith('tenants/') && this.storageService.isConfigured()) {
      deliveryUrl = await this.storageService.generatePresignedDownloadUrl(tenantId, deliveryUrl, 7200); // 2 hours
    }

    return {
      streamUrl: deliveryUrl,
      isFreePreview: Boolean(lesson.isFreePreview),
      drmProtected: Boolean(lesson.drmKeyId),
      lessonId: lesson.id,
    };
  }
}
