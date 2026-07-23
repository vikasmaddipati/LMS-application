// @ts-nocheck
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { AiProctoringService } from './ai-proctoring.service';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';

interface FramePayload {
  attemptId: string;
  imageBase64: string;
}

@WebSocketGateway({ namespace: '/proctoring', cors: { origin: '*' } })
export class ProctoringGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly aiProctoringService: AiProctoringService) {}

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('proctor:telemetry_frame')
  async handleTelemetryFrame(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: FramePayload,
  ) {
    const buffer = Buffer.from(payload.imageBase64, 'base64');
    
    const result = await this.aiProctoringService.analyzeFrameBuffer(
      payload.attemptId,
      buffer,
    );

    // Immediate dynamic feedback back to client socket
    client.emit('proctor:telemetry_result', result);

    if (result.status === 'TERMINATE') {
      client.emit('proctor:exam_terminated', {
        reason: 'Maximum proctoring violation limit breached.',
      });
      client.disconnect();
    }
  }
}

