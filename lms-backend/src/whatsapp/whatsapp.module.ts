import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { WhatsAppCloudService } from './whatsapp-cloud.service';
import { WhatsappDispatchWorker } from './workers/whatsapp-dispatch.worker';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [WhatsappController],
  providers: [WhatsappService, WhatsAppCloudService, WhatsappDispatchWorker],
  exports: [WhatsappService, WhatsAppCloudService],
})
export class WhatsappModule {}
