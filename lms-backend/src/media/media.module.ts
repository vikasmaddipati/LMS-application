import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MediaService } from './media.service';
import { S3StorageService } from './storage.service';
import { MediaConvertService } from './mediaconvert.service';
import { HlsDeliveryService } from './hls-delivery.service';
import { DrmService } from './drm.service';
import { MediaController } from './media.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [MediaController],
  providers: [
    MediaService,
    S3StorageService,
    MediaConvertService,
    HlsDeliveryService,
    DrmService,
  ],
  exports: [
    MediaService,
    S3StorageService,
    MediaConvertService,
    HlsDeliveryService,
    DrmService,
  ],
})
export class MediaModule {}
