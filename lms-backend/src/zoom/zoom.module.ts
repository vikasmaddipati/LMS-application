import { Module } from '@nestjs/common';
import { ZoomService } from './zoom.service';
import { ZoomAuthService } from './zoom-auth.service';
import { ZoomSdkService } from './zoom-sdk.service';
import { ZoomController } from './zoom.controller';
import { ZoomWebhookController } from './zoom-webhook.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ZoomController, ZoomWebhookController],
  providers: [ZoomService, ZoomAuthService, ZoomSdkService],
  exports: [ZoomService, ZoomAuthService, ZoomSdkService],
})
export class ZoomModule {}
