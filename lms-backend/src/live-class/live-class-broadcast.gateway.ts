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
export class LiveClassBroadcastGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(LiveClassBroadcastGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client Connected to Live Broadcast Gateway: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(
      `Client Disconnected from Live Broadcast Gateway: ${client.id}`,
    );
  }

  @SubscribeMessage('join-user-room')
  handleJoinUserRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: string },
  ) {
    if (data?.userId) {
      client.join(`user:${data.userId}`);
      this.logger.log(
        `Socket ${client.id} joined user room: user:${data.userId}`,
      );
    }
  }

  @SubscribeMessage('join-course-room')
  handleJoinCourseRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { courseId: string },
  ) {
    if (data?.courseId) {
      client.join(`course:${data.courseId}`);
      this.logger.log(
        `Socket ${client.id} joined course room: course:${data.courseId}`,
      );
    }
  }

  @SubscribeMessage('join-instructor-room')
  handleJoinInstructorRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { instructorId: string },
  ) {
    if (data?.instructorId) {
      client.join(`instructor:${data.instructorId}`);
      this.logger.log(
        `Socket ${client.id} joined instructor room: instructor:${data.instructorId}`,
      );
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
    this.server
      .to(`instructor:${payload.instructorId}`)
      .emit('student-enrolled', payload);
  }

  // Helper method to emit live class start event to enrolled course channel & user rooms
  broadcastLiveClassStarted(payload: {
    liveClassId: string;
    courseId: string;
    courseName?: string;
    title: string;
    teacher: string;
    roomName: string;
    enrolledStudentIds: string[];
  }) {
    if (!this.server) return;

    // Broadcast to course channel
    this.server
      .to(`course:${payload.courseId}`)
      .emit('live-class-started', payload);

    // Global namespace broadcast so active student tabs receive instant alert
    this.server.emit('live-class-started', payload);

    // Broadcast to individual student sockets with rich notification
    for (const studentId of payload.enrolledStudentIds) {
      this.server.to(`user:${studentId}`).emit('live-class-started', payload);
      this.server.to(`user:${studentId}`).emit('notification-received', {
        title: 'Your teacher has started a live class. Join now.',
        message: `${payload.teacher} has started a live session for ${payload.courseName || payload.title}. Join now to participate!`,
        courseName: payload.courseName,
        type: 'LIVE_CLASS',
        liveClassId: payload.liveClassId,
        courseId: payload.courseId,
        roomName: payload.roomName,
        createdAt: new Date(),
      });
    }

    this.logger.log(
      `Broadcasted live-class-started event for "${payload.courseName || payload.title}" to ${payload.enrolledStudentIds.length} enrolled students.`,
    );
  }

  broadcastLiveClassEnded(payload: {
    liveClassId: string;
    roomName: string;
    courseId: string;
    instructorId?: string;
    enrolledStudentIds?: string[];
  }) {
    if (!this.server) return;
    this.server.emit('live-class-ended', payload);
    this.logger.log(
      `Broadcasted live-class-ended event for room ${payload.roomName}`,
    );
  }

  broadcastLiveClassTerminated(payload: { liveClassId: string; roomName: string; courseId: string; reason?: string; instructorId?: string; terminatedAt?: Date | string }) {
    if (!this.server) return;
    this.server.to(`course:${payload.courseId}`).emit('live-class-terminated', payload);
    this.logger.log(`Broadcasted live-class-terminated event for room ${payload.roomName}`);
  }

  broadcastLiveClassCreated(payload: { liveClassId: string; roomName?: string; courseId: string; title?: string; scheduledAt?: Date | string; enrolledStudentIds?: string[] }) {
    if (!this.server) return;
    this.server.to(`course:${payload.courseId}`).emit('live-class-created', payload);
    this.logger.log(`Broadcasted live-class-created event for room ${payload.roomName}`);
  }

  broadcastLiveClassRescheduled(payload: { sessionId: string; roomName?: string; courseId: string; title?: string; instructorId?: string; newScheduledAt?: string; newDurationMinutes?: number }) {
    if (!this.server) return;
    this.server.to(`course:${payload.courseId}`).emit('live-class-rescheduled', payload);
    this.logger.log(`Broadcasted live-class-rescheduled event for session ${payload.sessionId}`);
  }

  @SubscribeMessage('room-chat-send')
  handleRoomChatSend(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; senderName: string; message: string },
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

  // WebRTC Peer-to-Peer Signaling Bridge
  @SubscribeMessage('webrtc-join-room')
  handleWebRtcJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; identity: string; name?: string; role?: string },
  ) {
    if (!data?.roomName) return;
    const channel = `webrtc:${data.roomName}`;
    client.join(channel);
    this.logger.log(`[WebRTC Signaling] Socket ${client.id} (${data.identity || 'peer'}, role: ${data.role || 'user'}) joined ${channel}`);
    // Announce to other peers in room that a new participant joined
    client.to(channel).emit('webrtc-peer-joined', {
      socketId: client.id,
      identity: data.identity,
      name: data.name,
      role: data.role,
    });
  }

  @SubscribeMessage('webrtc-signal')
  handleWebRtcSignal(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      roomName: string;
      targetSocketId?: string;
      senderIdentity?: string;
      senderName?: string;
      senderRole?: string;
      signal: any;
    },
  ) {
    if (!data?.roomName) return;
    const payload = {
      senderSocketId: client.id,
      senderIdentity: data.senderIdentity,
      senderName: data.senderName,
      senderRole: data.senderRole,
      signal: data.signal,
    };

    if (data.targetSocketId) {
      this.server.to(data.targetSocketId).emit('webrtc-signal', payload);
    } else {
      client.to(`webrtc:${data.roomName}`).emit('webrtc-signal', payload);
    }
  }

  @SubscribeMessage('webrtc-track-state')
  handleWebRtcTrackState(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      roomName: string;
      identity: string;
      isCameraEnabled: boolean;
      isMicrophoneEnabled: boolean;
    },
  ) {
    if (!data?.roomName) return;
    client.to(`webrtc:${data.roomName}`).emit('webrtc-track-state', data);
  }

  @SubscribeMessage('webrtc-reaction')
  handleWebRtcReaction(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; senderName: string; emoji: string },
  ) {
    if (!data?.roomName) return;
    client.to(`webrtc:${data.roomName}`).emit('webrtc-reaction', data);
  }

  @SubscribeMessage('webrtc-hand-raise')
  handleWebRtcHandRaise(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; identity: string; name: string; role: string; handRaised: boolean },
  ) {
    if (!data?.roomName) return;
    client.to(`webrtc:${data.roomName}`).emit('webrtc-hand-raise', data);
  }

  @SubscribeMessage('webrtc-screen-state')
  handleWebRtcScreenState(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; identity: string; isSharing: boolean },
  ) {
    if (!data?.roomName) return;
    client.to(`webrtc:${data.roomName}`).emit('webrtc-screen-state', data);
  }

  @SubscribeMessage('webrtc-leave-room')
  handleWebRtcLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomName: string; identity: string },
  ) {
    if (!data?.roomName) return;
    const channel = `webrtc:${data.roomName}`;
    client.leave(channel);
    client.to(channel).emit('webrtc-peer-left', {
      socketId: client.id,
      identity: data.identity,
    });
    this.logger.log(`[WebRTC Signaling] Socket ${client.id} (${data.identity}) left ${channel}`);
  }
}
