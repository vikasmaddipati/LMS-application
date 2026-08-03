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

  @SubscribeMessage('join-instructor-room')
  handleJoinInstructorRoom(@ConnectedSocket() client: Socket, @MessageBody() data: { instructorId: string }) {
    if (data?.instructorId) {
      client.join(`instructor:${data.instructorId}`);
      this.logger.log(`Socket ${client.id} joined instructor room: instructor:${data.instructorId}`);
    }
  }

  broadcastStudentEnrolled(payload: {
    instructorId: string;
    studentId: string;
    studentName: string;
    courseId: string;
    courseTitle: string;
    enrolledAt: Date;
  }) {
    if (!this.server || !payload.instructorId) return;
    this.server.to(`instructor:${payload.instructorId}`).emit('student-enrolled', payload);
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

    // Global broadcast to all connected clients
    this.server.emit('live-class-started', payload);

    // Broadcast to course channel
    if (payload.courseId) {
      this.server.to(`course:${payload.courseId}`).emit('live-class-started', payload);
    }

    // Broadcast to individual student sockets
    if (payload.enrolledStudentIds && payload.enrolledStudentIds.length > 0) {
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
    }

    this.logger.log(`Broadcasted live-class-started event globally and to enrolled students.`);
  }

  broadcastLiveClassCreated(payload: {
    liveClassId: string;
    courseId: string;
    title: string;
    scheduledAt: Date;
    enrolledStudentIds: string[];
  }) {
    if (!this.server) return;

    // Global broadcast to all connected clients
    this.server.emit('live-class-created', payload);

    if (payload.courseId) {
      this.server.to(`course:${payload.courseId}`).emit('live-class-created', payload);
    }

    if (payload.enrolledStudentIds && payload.enrolledStudentIds.length > 0) {
      for (const studentId of payload.enrolledStudentIds) {
        this.server.to(`user:${studentId}`).emit('live-class-created', payload);
        this.server.to(`user:${studentId}`).emit('notification-received', {
          title: `📅 NEW LIVE CLASS SCHEDULED: ${payload.title}`,
          message: `A new live class "${payload.title}" has been scheduled.`,
          type: 'LIVE_CLASS_SCHEDULED',
          liveClassId: payload.liveClassId,
          courseId: payload.courseId,
          scheduledAt: payload.scheduledAt,
          createdAt: new Date(),
        });
      }
    }

    this.logger.log(`Broadcasted live-class-created event globally and to enrolled students.`);
  }

  broadcastLiveClassEnded(payload: { liveClassId: string; roomName: string; courseId: string }) {
    if (!this.server) return;
    this.server.to(`course:${payload.courseId}`).emit('live-class-ended', payload);
    this.logger.log(`Broadcasted live-class-ended event for room ${payload.roomName}`);
  }

  @SubscribeMessage('room-chat-send')
  handleRoomChatSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomName: string; senderName: string; message: string },
  ) {
    if (!this.server || !data || !data.message) return;
    const chatPayload = {
      from: data.senderName || 'Participant',
      message: data.message,
      timestamp: Date.now(),
    };
    this.server.emit('room-chat-message', chatPayload);
    this.server.emit('live-chat-message', chatPayload);
  }
}
