// @ts-nocheck
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { CommunityService } from '../community.service';
import { NotificationService } from '../../notification/notification.service';

import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: { origin: '*' }, // Should match main.ts in production
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly communityService: CommunityService, private readonly notificationService: NotificationService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    // In production, parse JWT from client.handshake.auth.token and attach tenantId here
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { tenantId: string; groupId: string }
  ) {
    // Strict isolation: Room names are prefixed by tenantId to prevent cross-tenant message leaks
    const roomName = `tenant_${payload.tenantId}_group_${payload.groupId}`;
    client.join(roomName);
    this.logger.log(`Client ${client.id} joined room ${roomName}`);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { tenantId: string; senderId: string; groupId: string; content: string }
  ) {
    try {
      // 1. Save to MySQL via Prisma
      const savedMessage = await this.communityService.saveMessage(
        payload.tenantId,
        payload.senderId,
        payload.groupId,
        payload.content,
      );

      // 2. Broadcast to everyone in that specific tenant's group
      const roomName = `tenant_${payload.tenantId}_group_${payload.groupId}`;
      this.server.to(roomName).emit('newMessage', savedMessage);
        // Trigger push notification (mock token) for demonstration
        const mockToken = savedMessage.sender?.email || '';
        this.notificationService.sendPushNotification(mockToken, 'New Message', savedMessage.content);
    } catch (error) {
      this.logger.error('Failed to process message', error);
      client.emit('error', 'Failed to send message.');
    }
  }
}

