import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

/**
 * NO-REDIS WebSocket Gateway
 * Uses native Node.js Memory Maps to track active connections and presence.
 */
@WebSocketGateway({
  cors: { origin: '*' }, // Configure appropriately for production
  namespace: '/community',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // In-Memory state for Presence and Typing Indicators
  // Maps userId -> Set of Socket IDs (handles multiple tabs)
  private userSockets: Map<string, Set<string>> = new Map();

  constructor(private readonly chatService: ChatService) {}

  async handleConnection(client: Socket) {
    // In production, extract JWT from handshake auth/headers and decode userId
    const userId = client.handshake.query.userId as string;

    if (!userId) {
      client.disconnect();
      return;
    }

    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)?.add(client.id);

    // Optional: Broadcast "User Online" status to shared channels
    client.data.userId = userId;
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
        // Optional: Broadcast "User Offline"
      }
    }
  }

  @SubscribeMessage('joinChannel')
  async handleJoinChannel(
    @MessageBody() payload: { channelId: string },
    @ConnectedSocket() client: Socket,
  ) {
    // 1. Verify access via DB
    const hasAccess = await this.chatService.validateChannelAccess(
      payload.channelId,
      client.data.userId,
    );
    if (hasAccess) {
      // 2. Join native Socket.io room
      client.join(payload.channelId);
      return { status: 'success', channelId: payload.channelId };
    }
    return { status: 'error', message: 'Forbidden' };
  }

  @SubscribeMessage('leaveChannel')
  handleLeaveChannel(
    @MessageBody() payload: { channelId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(payload.channelId);
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @MessageBody()
    payload: { channelId: string; content: string; mediaUrl?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;

    try {
      // 1. Fast MySQL Persistence
      const savedMessage = await this.chatService.saveMessage(
        payload.channelId,
        userId,
        payload.content,
        payload.mediaUrl,
      );

      // 2. Broadcast to all clients in the room (including sender to ack)
      this.server.to(payload.channelId).emit('newMessage', savedMessage);

      return { status: 'success' };
    } catch (error) {
      return { status: 'error', message: error.message };
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() payload: { channelId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    // Broadcast to room excluding sender
    client.to(payload.channelId).emit('userTyping', {
      userId: client.data.userId,
      isTyping: payload.isTyping,
    });
  }
}
