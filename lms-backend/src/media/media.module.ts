import { Module } from '@nestjs/common';
import { MediaService } from './media.service';
import { DrmService } from './drm.service';
import { MediaController } from './media.controller';

@Module({
  controllers: [MediaController],
  providers: [MediaService, DrmService],
  exports: [MediaService, DrmService],
})
export class MediaModule {}
