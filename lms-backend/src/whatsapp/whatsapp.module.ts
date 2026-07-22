import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { WhatsappDispatchWorker } from './workers/whatsapp-dispatch.worker';

@Module({
  controllers: [WhatsappController],
  providers: [WhatsappService, WhatsappDispatchWorker],
})
export class WhatsappModule {}
