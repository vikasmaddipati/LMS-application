import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/live-broadcast',
})
export class LiveClassBroadcastGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(LiveClassBroadcastGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client Connected to Live Broadcast Gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client Disconnected from Live Broadcast Gateway: ${client.id}`);
  }

  @SubscribeMessage('join-user-room')
  handleJoinUserRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { userId: string }) {
    if (data?.userId) {
      client.join(`user:${data.userId}`);
      this.logger.log(`Socket ${client.id} joined user room: user:${data.userId}`);
    }
  }

  @SubscribeMessage('join-course-room')
  handleJoinCourseRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { courseId: string }) {
    if (data?.courseId) {
      client.join(`course:${data.courseId}`);
      this.logger.log(`Socket ${client.id} joined course room: course:${data.courseId}`);
    }
  }

  // Helper method to emit live class start event to enrolled course channel & user rooms
  broadcastLiveClassStarted(payload: {
    liveClassId: string;
    courseId: string;
    title: string;
    teacher: string;
    roomName: string;
    enrolledStudentIds: string[];
  }) {
    if (!this.server) return;

    // Broadcast to course channel
    this.server.to(`course:${payload.courseId}`).emit('live-class-started', payload);

    // Broadcast to individual student sockets
    for (const studentId of payload.enrolledStudentIds) {
      this.server.to(`user:${studentId}`).emit('live-class-started', payload);
      this.server.to(`user:${studentId}`).emit('notification-received', {
        title: `🔴 LIVE NOW: ${payload.title}`,
        message: `${payload.teacher} has started a live session. Join now.`,
        type: 'LIVE_CLASS',
        liveClassId: payload.liveClassId,
        courseId: payload.courseId,
        roomName: payload.roomName,
        createdAt: new Date(),
      });
    }

    this.logger.log(`Broadcasted live-class-started event to ${payload.enrolledStudentIds.length} enrolled students.`);
  }

  broadcastLiveClassEnded(payload: { liveClassId: string; roomName: string; courseId: string }) {
    if (!this.server) return;
    this.server.to(`course:${payload.courseId}`).emit('live-class-ended', payload);
    this.logger.log(`Broadcasted live-class-ended event for room ${payload.roomName}`);
  }
}
