import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { RedisService } from '../core/redis/redis.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly redisService: RedisService) {}

  handleConnection(client: Socket) {
    // In production, decode JWT from client.handshake.auth.token
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_channel')
  handleJoinChannel(client: Socket, payload: { channelId: string }) {
    client.join(payload.channelId);
    this.logger.log(`Client ${client.id} joined channel ${payload.channelId}`);
  }

  @SubscribeMessage('send_message')
  async handleMessage(client: Socket, payload: { channelId: string, content: string, senderId: string }) {
    this.logger.log(`Message received for channel ${payload.channelId}`);
    
    // 1. AI Moderation Heuristic (Stub)
    const isFlagged = payload.content.includes('badword');
    
    const message = {
      ...payload,
      isFlagged,
      timestamp: new Date().toISOString()
    };

    // 2. Broadcast immediately to socket clients
    this.server.to(payload.channelId).emit('new_message', message);

    // 3. Queue for persistence in PostgreSQL (BullMQ simulation)
    this.triggerPersistenceWorker(message);
  }

  private triggerPersistenceWorker(message: any) {
    // BullMQ Queue.add('persist_message', message)
    // console.log(`[Queue] Triggered async chat persistence`);
  }
}
