import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@nestjs/config';
import { WebinarController } from './webinar.controller';
import { WebinarService } from './webinar.service';
import { WebinarAutomationService } from './webinar-automation.service';
import { WebinarReminderProcessor } from './webinar-reminder.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationModule } from '../notification/notification.module';
import { EventBusService } from '../common/events/event-bus.service';
import { ZoomModule } from '../zoom/zoom.module';
import { InternalWebinarProvider } from './providers/internal-webinar.provider';
import { ZoomWebinarProvider } from './providers/zoom-webinar.provider';
import { WebinarProviderFactory } from './providers/webinar-provider.factory';

@Module({
  imports: [
    PrismaModule,
    NotificationModule,
    ConfigModule,
    ZoomModule,
    BullModule.registerQueue({
      name: 'webinar',
    }),
  ],
  controllers: [WebinarController],
  providers: [
    WebinarService,
    WebinarAutomationService,
    WebinarReminderProcessor,
    EventBusService,
    InternalWebinarProvider,
    ZoomWebinarProvider,
    WebinarProviderFactory,
  ],
  exports: [WebinarService, WebinarProviderFactory],
})
export class WebinarModule {}
