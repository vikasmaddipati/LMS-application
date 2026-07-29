import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationPreferenceService } from './notification-preference.service';
import { NotificationController } from './notification.controller';
import { LiveClassBroadcastGateway } from '../live-class/live-class-broadcast.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { EventBusService } from '../common/events/event-bus.service';

@Module({
  imports: [PrismaModule],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    NotificationPreferenceService,
    LiveClassBroadcastGateway,
    EventBusService,
  ],
  exports: [
    NotificationService,
    NotificationPreferenceService,
    LiveClassBroadcastGateway,
    EventBusService,
  ],
})
export class NotificationModule {}
