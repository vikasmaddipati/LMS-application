// @ts-nocheck
import { Controller, Post, Get, Body, Param, UseGuards, Req, Res, HttpStatus } from '@nestjs/common';
import { MediaService } from './media.service';
import { DrmService } from './drm.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/v1/media')
export class MediaController {
  constructor(
    private readonly mediaService: MediaService,
    private readonly drmService: DrmService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('presigned-url')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('INSTRUCTOR', 'ADMIN')
  async getPresignedUrl(@Body() body: { fileName: string, contentType: string }, @Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.mediaService.generatePresignedUrl(body.fileName, body.contentType, tenantId);
  }

  @Post('webhook/mediaconvert')
  async handleMediaConvertWebhook(@Body() body: any) {
    // AWS EventBridge payload format
    if (body.source === 'aws.mediaconvert') {
      const status = body.detail.status;
      const jobId = body.detail.jobId;
      // You'd extract the lessonId from UserMetadata injected during CreateJobCommand
      const lessonId = body.detail.userMetadata?.lessonId;

      if (lessonId && status === 'COMPLETE') {
        const outputGroup = body.detail.outputGroupDetails[0];
        const playlistUrl = outputGroup.playlistFilePaths[0];

        // Mark the lesson as processed and update video URL
        await this.prisma.extended.lesson.update({
          where: { id: lessonId },
          data: { videoUrl: playlistUrl }
        });
      }
    }
    return { success: true };
  }

  @Get('drm/:lessonId')
  @UseGuards(JwtAuthGuard)
  async getDrmKey(
    @Param('lessonId') lessonId: string, 
    @Req() req: any, 
    @Res() res: Response
  ) {
    try {
      const userId = req.user.sub;
      const tenantId = req.user.tenantId;

      const rawKey = await this.drmService.deliverKey(lessonId, userId, tenantId);
      
      // Serve the raw binary key back to the HLS player
      res.setHeader('Content-Type', 'application/octet-stream');
      res.status(HttpStatus.OK).send(rawKey);
    } catch (error) {
      res.status(HttpStatus.FORBIDDEN).send('Access Denied');
    }
  }
}

