import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DrmService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generates a new AES-128 key for a lesson.
   * Returns the key hex and its ID.
   */
  async generateKeyForLesson(lessonId: string): Promise<{ keyId: string, hexKey: string }> {
    const key = crypto.randomBytes(16);
    const keyId = crypto.randomUUID();
    
    // Ideally store the exact AES key securely inside AWS KMS, Vault, or DB mapping
    await this.prisma.extended.lesson.update({
      where: { id: lessonId },
      data: { drmKeyId: keyId }
    });

    return { keyId, hexKey: key.toString('hex') };
  }

  /**
   * Endpoint to serve the DRM key to the HLS video player.
   * Player calls this URL when it encounters #EXT-X-KEY in the .m3u8 playlist.
   */
  async deliverKey(lessonId: string, userId: string, tenantId: string): Promise<Buffer> {
    // 1. Verify user is enrolled in the course that contains this lesson
    const lesson = await this.prisma.extended.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: { userId: userId }
                }
              }
            }
          }
        }
      }
    });

    if (!lesson) {
      throw new UnauthorizedException('Lesson not found');
    }

    if (lesson.section.course.enrollments.length === 0 && !lesson.isFreePreview) {
      throw new UnauthorizedException('You must be enrolled to view this content');
    }

    // 2. Retrieve key from Vault / DB. (Using a deterministic dummy key for MVP)
    // In production, fetch the raw 16-byte key corresponding to lesson.drmKeyId
    const rawKey = crypto.createHash('md5').update(`secret-${lesson.drmKeyId}`).digest();
    
    return rawKey;
  }
}
