import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Inject, forwardRef } from '@nestjs/common';
import { CommunityService } from './community.service';
import { NotificationService } from '../notification/notification.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/community-chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    @Inject(forwardRef(() => CommunityService))
    private readonly communityService: CommunityService,
    private readonly notificationService: NotificationService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected to Community Chat: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected from Community Chat: ${client.id}`);
  }

  @SubscribeMessage('join_channel')
  handleJoinChannel(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { channelId: string },
  ) {
    if (payload?.channelId) {
      client.join(payload.channelId);
      this.logger.log(`Client ${client.id} joined channel ${payload.channelId}`);
    }
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      channelId: string;
      content: string;
      senderId: string;
      tenantId?: string;
      isGroup?: boolean;
    },
  ) {
    if (!payload?.channelId || !payload?.content || !payload?.senderId) {
      return;
    }

    this.logger.log(`Persisting message for channel ${payload.channelId}`);

    try {
      // 1. Real Database Persistence
      const saved = await this.communityService.saveMessage(
        payload.tenantId || 'default',
        payload.senderId,
        payload.channelId,
        payload.content,
        Boolean(payload.isGroup),
      );

      // 2. Broadcast in real-time to all socket subscribers in the room
      if (this.server) {
        this.server.to(payload.channelId).emit('new_message', saved);
        this.server.emit('community_message_received', saved);
      }

      // 3. Notification dispatch if direct message
      if (!payload.isGroup && payload.channelId) {
        await this.notificationService.createNotification(
          payload.tenantId || 'default',
          payload.channelId,
          '💬 New Community Message',
          payload.content.substring(0, 100),
          'COMMUNITY_CHAT',
        );
      }

      return { status: 'success', message: saved };
    } catch (err: any) {
      this.logger.error(`Failed to handle chat message: ${err.message}`);
      client.emit('chat_error', { error: err.message });
    }
  }
}
