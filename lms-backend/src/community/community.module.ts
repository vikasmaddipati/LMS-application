import { Module } from '@nestjs/common';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';
import { ChatGateway } from './chat.gateway';
import { ChatPersistenceWorker } from './workers/chat-persistence.worker';

@Module({
  controllers: [CommunityController],
  providers: [CommunityService, ChatGateway, ChatPersistenceWorker],
})
export class CommunityModule {}
