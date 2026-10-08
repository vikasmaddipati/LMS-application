import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Res,
  HttpStatus,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { MediaService } from './media.service';
import { S3StorageService } from './storage.service';
import { MediaConvertService } from './mediaconvert.service';
import { HlsDeliveryService } from './hls-delivery.service';
import { DrmService } from './drm.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/v1/media')
export class MediaController {
  private readonly logger = new Logger(MediaController.name);

  constructor(
    private readonly mediaService: MediaService,
    private readonly storageService: S3StorageService,
    private readonly mediaConvertService: MediaConvertService,
    private readonly hlsDeliveryService: HlsDeliveryService,
    private readonly drmService: DrmService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('presigned-url')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR', 'ADMIN')
  async getPresignedUrl(
    @Body() body: { fileName: string; contentType: string; category?: 'videos' | 'documents' | 'certificates' | 'uploads' },
    @Req() req: any,
  ) {
    const tenantId = req.user.tenantId;
    if (this.storageService.isConfigured()) {
      return this.storageService.generatePresignedUploadUrl(
        tenantId,
        body.fileName,
        body.contentType,
        body.category || 'uploads',
      );
    }
    // Fallback to mediaService legacy method
    return this.mediaService.generatePresignedUrl(
      body.fileName,
      body.contentType,
      tenantId,
    );
  }

  @Post('transcode')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR', 'ADMIN')
  async startTranscoding(
    @Body() body: { s3Key: string; lessonId: string },
    @Req() req: any,
  ) {
    const tenantId = req.user.tenantId;
    if (this.mediaConvertService.isConfigured()) {
      return this.mediaConvertService.submitTranscodeJob(
        tenantId,
        body.lessonId,
        body.s3Key,
      );
    }
    return this.mediaService.triggerTranscodeJob(body.s3Key, body.lessonId);
  }

  @Post('webhook/mediaconvert')
  async handleMediaConvertWebhook(@Body() body: any) {
    // AWS EventBridge payload validation
    if (body.source === 'aws.mediaconvert') {
      const status = body.detail?.status;
      const userMetadata = body.detail?.userMetadata;
      const lessonId = userMetadata?.lessonId;

      this.logger.log(`MediaConvert webhook received for lesson ${lessonId}: status ${status}`);

      if (lessonId && status === 'COMPLETE') {
        const outputGroup = body.detail?.outputGroupDetails?.[0];
        const playlistUrl = outputGroup?.playlistFilePaths?.[0];

        if (playlistUrl) {
          await this.prisma.extended.lesson.update({
            where: { id: lessonId },
            data: { videoUrl: playlistUrl },
          });
        }
      }
    }
    return { success: true };
  }

  @Get('hls/:lessonId')
  @UseGuards(JwtAuthGuard)
  async getHlsPlayback(
    @Param('lessonId') lessonId: string,
    @Req() req: any,
  ) {
    const userId = req.user.sub || req.user.id;
    const tenantId = req.user?.tenantId || (req.headers['x-tenant-id'] as string) || req.tenantId || 'default';
    return this.hlsDeliveryService.getPlaybackStream(lessonId, userId, tenantId);
  }

  @Get('drm/speke-status')
  @UseGuards(JwtAuthGuard)
  getSpekeStatus() {
    return this.drmService.getSpekeConfiguration();
  }

  @Get('drm/:lessonId')
  @UseGuards(JwtAuthGuard)
  async getDrmKey(
    @Param('lessonId') lessonId: string,
    @Req() req: any,
    @Res() res: Response,
  ) {
    try {
      const userId = req.user.sub || req.user.id;
      const tenantId = req.user?.tenantId || (req.headers['x-tenant-id'] as string) || req.tenantId || 'default';

      const rawKey = await this.drmService.deliverKey(
        lessonId,
        userId,
        tenantId,
      );

      // Serve the raw binary AES-128 key back to the HLS player
      res.setHeader('Content-Type', 'application/octet-stream');
      res.status(HttpStatus.OK).send(rawKey);
    } catch (error) {
      res.status(HttpStatus.FORBIDDEN).send('Access Denied');
    }
  }
}
