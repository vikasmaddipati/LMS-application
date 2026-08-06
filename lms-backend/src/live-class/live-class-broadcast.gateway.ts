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

  broadcastLiveClassTerminated(payload: {
    liveClassId: string;
    roomName: string;
    courseId?: string;
    instructorId?: string;
    reason: string;
    terminatedAt: Date;
  }) {
    if (!this.server) return;

    this.server.emit('live-class-terminated', payload);

    if (payload.courseId) {
      this.server.to(`course:${payload.courseId}`).emit('live-class-terminated', payload);
    }

    if (payload.instructorId) {
      this.server.to(`user:${payload.instructorId}`).emit('live-class-terminated', payload);
      this.server.to(`user:${payload.instructorId}`).emit('notification-received', {
        title: `⚠️ LIVE CLASS TERMINATED: ${payload.reason}`,
        message: `Your live session has been automatically terminated (${payload.reason}).`,
        type: 'LIVE_CLASS_TERMINATED',
        liveClassId: payload.liveClassId,
        createdAt: new Date(),
      });
    }

    this.logger.log(`Broadcasted live-class-terminated event: ${payload.liveClassId} (${payload.reason})`);
  }

  broadcastLiveClassEnded(payload: {
    liveClassId: string;
    roomName: string;
    courseId?: string;
    instructorId?: string;
    enrolledStudentIds?: string[];
  }) {
    if (!this.server) return;

    // Global broadcast to all connected dashboard clients & active rooms
    this.server.emit('live-class-ended', payload);
    this.server.emit('live-class-force-end', payload);
    this.server.emit('class-ended-by-host', payload);
    this.server.emit('dashboard-refresh', { liveClassId: payload.liveClassId, roomName: payload.roomName });
    this.server.emit('class-completed', { liveClassId: payload.liveClassId, roomName: payload.roomName });
    this.server.emit('history-updated', { liveClassId: payload.liveClassId, roomName: payload.roomName });

    if (payload.courseId) {
      this.server.to(`course:${payload.courseId}`).emit('live-class-ended', payload);
      this.server.to(`course:${payload.courseId}`).emit('live-class-force-end', payload);
      this.server.to(`course:${payload.courseId}`).emit('class-ended-by-host', payload);
      this.server.to(`course:${payload.courseId}`).emit('dashboard-refresh', payload);
      this.server.to(`course:${payload.courseId}`).emit('class-completed', payload);
      this.server.to(`course:${payload.courseId}`).emit('history-updated', payload);
    }

    // Send instructor notification
    if (payload.instructorId) {
      this.server.to(`user:${payload.instructorId}`).emit('live-class-ended', payload);
      this.server.to(`user:${payload.instructorId}`).emit('live-class-force-end', payload);
      this.server.to(`user:${payload.instructorId}`).emit('class-ended-by-host', payload);
      this.server.to(`user:${payload.instructorId}`).emit('dashboard-refresh', payload);
      this.server.to(`user:${payload.instructorId}`).emit('class-completed', payload);
      this.server.to(`user:${payload.instructorId}`).emit('history-updated', payload);
      this.server.to(`user:${payload.instructorId}`).emit('notification-received', {
        title: '🏁 Live Class Completed',
        message: 'Your live class has ended successfully.',
        type: 'LIVE_CLASS_ENDED',
        liveClassId: payload.liveClassId,
        roomName: payload.roomName,
        createdAt: new Date(),
      });
    }

    // Send student notifications & force disconnect triggers
    if (payload.enrolledStudentIds && payload.enrolledStudentIds.length > 0) {
      for (const studentId of payload.enrolledStudentIds) {
        this.server.to(`user:${studentId}`).emit('live-class-ended', payload);
        this.server.to(`user:${studentId}`).emit('live-class-force-end', payload);
        this.server.to(`user:${studentId}`).emit('class-ended-by-host', payload);
        this.server.to(`user:${studentId}`).emit('dashboard-refresh', payload);
        this.server.to(`user:${studentId}`).emit('class-completed', payload);
        this.server.to(`user:${studentId}`).emit('history-updated', payload);
        this.server.to(`user:${studentId}`).emit('notification-received', {
          title: '🏁 Live Class Ended',
          message: 'The live class has been ended by the host.',
          type: 'LIVE_CLASS_ENDED',
          liveClassId: payload.liveClassId,
          roomName: payload.roomName,
          createdAt: new Date(),
        });
      }
    }

    this.logger.log(`Broadcasted live-class-ended, dashboard-refresh, class-completed, and history-updated events for room ${payload.roomName}`);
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

  broadcastLiveClassRescheduled(payload: {
    sessionId: string;
    title: string;
    courseId: string;
    instructorId: string;
    newScheduledAt: string;
    newDurationMinutes: number;
  }) {
    if (this.server) {
      this.server.emit('live-class-rescheduled', payload);
      this.logger.log(`Broadcasted live-class-rescheduled event for session ${payload.sessionId}`);
    }
  }
}
