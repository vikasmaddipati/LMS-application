import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ChatPersistenceWorker {
  private readonly logger = new Logger(ChatPersistenceWorker.name);

  constructor(private prisma: PrismaService) {}

  /**
   * BullMQ worker process method
   */
  async processPersistJob(job: { data: any }) {
    const message = job.data;
    
    // Asynchronous batch insertion to avoid Postgres locking
    await this.prisma.extended.chatMessage.create({
      data: {
        channelId: message.channelId,
        senderId: message.senderId,
        content: message.content,
        isFlagged: message.isFlagged,
        createdAt: new Date(message.timestamp)
      }
    });

    this.logger.debug(`Persisted message for channel ${message.channelId}`);
  }
}
