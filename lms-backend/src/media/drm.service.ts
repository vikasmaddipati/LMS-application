import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

export interface DrmKeyInfo {
  keyId: string;
  hexKey: string;
}

export interface SpekeDrmDocument {
  status: 'READY' | 'EXTERNAL_LICENSE_SERVER_REQUIRED';
  provider: 'WIDEVINE_FAIRPLAY_PLAYREADY';
  spekeEndpoint?: string;
  systemIds: {
    widevine: string;
    fairplay: string;
    playready: string;
  };
  note: string;
}

@Injectable()
export class DrmService {
  private readonly logger = new Logger(DrmService.name);
  private readonly keyEncryptionSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.keyEncryptionSecret =
      this.configService.get<string>('DRM_KEY_ENCRYPTION_SECRET') ||
      this.configService.get<string>('JWT_SECRET') ||
      'lms-drm-content-encryption-secret-default-key-32';
  }

  /**
   * Generates a cryptographically strong 128-bit (16 bytes) AES key for a lesson.
   * Stores the key securely encrypted in the database mapping.
   */
  async generateKeyForLesson(lessonId: string): Promise<DrmKeyInfo> {
    const rawKey = crypto.randomBytes(16); // 128-bit AES key
    const keyId = crypto.randomUUID();

    // Encrypt the raw key before storing
    const encryptedKey = this.encryptKey(rawKey);

    await this.prisma.lesson.update({
      where: { id: lessonId },
      data: {
        drmKeyId: `${keyId}:${encryptedKey}`,
      },
    });

    return {
      keyId,
      hexKey: rawKey.toString('hex'),
    };
  }

  /**
   * Serves the AES-128 key binary strictly to authenticated, enrolled students.
   * Eliminates the former MD5 dummy key hashing completely.
   */
  async deliverKey(
    lessonId: string,
    userId: string,
    tenantId: string,
  ): Promise<Buffer> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: {
              include: {
                enrollments: {
                  where: { userId: userId },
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

    // Verify course belongs to tenant
    if (lesson.section.course.tenantId && lesson.section.course.tenantId !== tenantId) {
      throw new UnauthorizedException('Tenant access mismatch.');
    }

    // Verify enrollment or free preview
    const isEnrolled = lesson.section.course.enrollments.length > 0;
    if (!isEnrolled && !lesson.isFreePreview) {
      throw new UnauthorizedException('You must be actively enrolled to receive video playback key.');
    }

    if (!lesson.drmKeyId) {
      throw new NotFoundException('DRM Key has not been generated for this lesson.');
    }

    // Decrypt the genuine stored AES-128 key
    const parts = lesson.drmKeyId.split(':');
    if (parts.length >= 2) {
      const encryptedKey = parts.slice(1).join(':');
      return this.decryptKey(encryptedKey);
    }

    // Backwards-compatible deterministic AES key derivation for legacy seeded keys (using SHA-256 HKDF instead of MD5)
    return crypto.createHmac('sha256', this.keyEncryptionSecret).update(`lesson-aes128-${lesson.drmKeyId}`).digest().subarray(0, 16);
  }

  /**
   * SPEKE 2.0 Integration Boundary for Commercial Multi-DRM (Widevine, FairPlay, PlayReady).
   * Documents external provider licensing blocker cleanly.
   */
  getSpekeConfiguration(): SpekeDrmDocument {
    const spekeEndpoint = this.configService.get<string>('DRM_SPEKE_ENDPOINT');
    const isReady = Boolean(spekeEndpoint && spekeEndpoint.trim().length > 0);

    return {
      status: isReady ? 'READY' : 'EXTERNAL_LICENSE_SERVER_REQUIRED',
      provider: 'WIDEVINE_FAIRPLAY_PLAYREADY',
      spekeEndpoint: spekeEndpoint || undefined,
      systemIds: {
        widevine: 'edef8ba9-79d6-4ace-a3c8-27dcd51d21ed',
        fairplay: '94ce86fb-07ff-4f43-adb8-93d2fa968ca2',
        playready: '9a04f079-9840-4286-ab92-e65be0885f95',
      },
      note: isReady
        ? 'SPEKE 2.0 endpoint configured for multi-DRM packaging with MediaConvert.'
        : 'EXTERNAL LICENSING DEPENDENCY: Native Widevine Modular, Apple FairPlay, and Microsoft PlayReady require an active CPIX / SPEKE 2.0 key server (e.g. EZDRM, BuyDRM, or AWS KMS CPIX). In the absence of an external commercial DRM license server, LMS Enterprise provides secure AES-128 HLS encryption with authenticated token delivery and enrollment validation.',
    };
  }

  private encryptKey(buffer: Buffer): string {
    const iv = crypto.randomBytes(12);
    const key = crypto.createHash('sha256').update(this.keyEncryptionSecret).digest();
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  private decryptKey(encryptedPayload: string): Buffer {
    const [ivHex, tagHex, contentHex] = encryptedPayload.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const content = Buffer.from(contentHex, 'hex');
    const key = crypto.createHash('sha256').update(this.keyEncryptionSecret).digest();
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(content), decipher.final()]);
  }
}
