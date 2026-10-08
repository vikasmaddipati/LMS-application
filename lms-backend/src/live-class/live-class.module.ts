import { Module } from '@nestjs/common';
import {
  LiveClassController,
  LiveClassesPluralController,
} from './live-class.controller';
import { LiveKitWebhookController } from './livekit-webhook.controller';
import { LiveClassService } from './live-class.service';
import { LivePresenceService } from './live-presence.service';
import { LiveClassBroadcastGateway } from './live-class-broadcast.gateway';
import { WebinarSimulationService } from './webinar-simulation.service';
import { NotificationModule } from '../notification/notification.module';
import { AttendanceModule } from '../attendance/attendance.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../core/redis/redis.module';
import { EventBusService } from '../common/events/event-bus.service';

@Module({
  imports: [PrismaModule, RedisModule, NotificationModule, AttendanceModule],
  controllers: [
    LiveClassController,
    LiveClassesPluralController,
    LiveKitWebhookController,
  ],
  providers: [
    LiveClassService,
    LivePresenceService,
    LiveClassBroadcastGateway,
    WebinarSimulationService,
    EventBusService,
  ],
  exports: [
    LiveClassService,
    LivePresenceService,
    LiveClassBroadcastGateway,
    EventBusService,
  ],
})
export class LiveClassModule {}
