import { Module } from '@nestjs/common';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';
import { ChatGateway } from './chat.gateway';
import { ChatPersistenceWorker } from './workers/chat-persistence.worker';
import { CommunityEnrollmentListener } from './listeners/community-enrollment.listener';
import { EventBusService } from '../common/events/event-bus.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, NotificationModule],
  controllers: [CommunityController],
  providers: [
    CommunityService,
    ChatGateway,
    ChatPersistenceWorker,
    CommunityEnrollmentListener,
    EventBusService,
  ],
  exports: [CommunityService],
})
export class CommunityModule {}
