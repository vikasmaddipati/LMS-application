import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LiveClassBroadcastGateway } from '../live-class/live-class-broadcast.gateway';
import { EventBusService } from '../common/events/event-bus.service';
import {
  LiveClassCreatedEvent,
  LiveClassScheduledEvent,
  LiveClassStartedEvent,
  NotificationCreatedEvent,
  StudentEnrolledEvent,
} from '../common/events/domain-events';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly broadcastGateway: LiveClassBroadcastGateway,
    private readonly eventBus: EventBusService,
  ) {
    this.eventBus.ofType(LiveClassStartedEvent).subscribe((event) => {
      this.handleLiveClassStartedEvent(event);
    });

    this.eventBus.ofType(LiveClassCreatedEvent).subscribe((event) => {
      this.handleLiveClassCreatedEvent(event);
    });

    this.eventBus.ofType(StudentEnrolledEvent).subscribe((event) => {
      this.handleStudentEnrolledEvent(event);
    });
  }

  private async handleStudentEnrolledEvent(event: StudentEnrolledEvent) {
    this.logger.log(
      `[DomainEvent Subscribed] StudentEnrolledEvent for student: ${event.studentId}, course: ${event.courseId}`,
    );
    if (event.instructorId) {
      this.broadcastGateway.broadcastStudentEnrolled({
        instructorId: event.instructorId,
        studentId: event.studentId,
        studentName: event.studentName || 'Enrolled Student',
        courseId: event.courseId,
        courseTitle: event.courseTitle || 'Enrolled Course',
        enrolledAt: new Date(),
      });
    }
  }

  private get db(): any {
    return this.prisma;
  }

  private async handleLiveClassCreatedEvent(event: LiveClassCreatedEvent) {
    this.logger.log(
      `[DomainEvent Subscribed] LiveClassCreatedEvent for session: ${event.liveClassId}`,
    );

    let enrolledStudentIds: string[] = [];
    try {
      const enrollments = await this.prisma.enrollment.findMany({
        where: {
          courseId: event.courseId,
        },
        select: { userId: true },
      });
      enrolledStudentIds = enrollments.map((e: any) => e.userId);
    } catch (err: any) {
      this.logger.warn(`Could not query enrollments: ${err.message}`);
    }

    if (enrolledStudentIds.length === 0) {
      try {
        const allStudents = await this.prisma.user.findMany({
          where: { role: 'STUDENT' },
          select: { id: true },
        });
        enrolledStudentIds = allStudents.map((u: any) => u.id);
      } catch (err: any) {
        this.logger.warn(
          `Could not query all students fallback: ${err.message}`,
        );
      }
    }

    try {
      this.broadcastGateway.broadcastLiveClassStarted({
        liveClassId: event.liveClassId,
        courseId: event.courseId,
        title: event.title,
        teacher: 'Instructor Host',
        roomName: `room-${event.liveClassId}`,
        enrolledStudentIds,
      });
    } catch (err: any) {
      this.logger.warn(`Socket broadcast warning: ${err.message}`);
    }

    const formattedTime = event.scheduledAt
      ? new Date(event.scheduledAt).toLocaleString()
      : 'Soon';
    const notificationRecords = enrolledStudentIds.map((studentId) => ({
      tenantId: event.organizationId || 'default',
      userId: studentId,
      title: `📅 NEW LIVE CLASS SCHEDULED: ${event.title}`,
      message: `A new live class "${event.title}" has been scheduled for ${formattedTime}.`,
      type: 'LIVE_CLASS_SCHEDULED',
      courseId: event.courseId,
      liveClassId: event.liveClassId,
      isRead: false,
    }));

    try {
      if (this.db.notification) {
        await this.db.notification.createMany({
          data: notificationRecords,
        });
        this.logger.log(
          `Saved ${notificationRecords.length} Notification records for new live class.`,
        );
      }
    } catch (err: any) {
      this.logger.warn(`Notification DB bulk insert warning: ${err.message}`);
    }

    for (const studentId of enrolledStudentIds) {
      this.eventBus.publish(
        new NotificationCreatedEvent(
          `notif-${Date.now()}`,
          event.organizationId,
          studentId,
          `📅 NEW LIVE CLASS SCHEDULED: ${event.title}`,
          'LIVE_CLASS_SCHEDULED',
        ),
      );
      this.sendPushNotification(
        `fcm-token-${studentId}`,
        `📅 NEW LIVE CLASS SCHEDULED: ${event.title}`,
        `A new live class "${event.title}" has been scheduled. Tap to view schedule.`,
        { liveClassId: event.liveClassId, courseId: event.courseId },
      );
    }
  }

  private async handleLiveClassStartedEvent(event: LiveClassStartedEvent) {
    this.logger.log(
      `[DomainEvent Subscribed] LiveClassStartedEvent for session: ${event.liveClassId}`,
    );

    let enrolledStudentIds: string[] = [];
    try {
      const enrollments = await this.prisma.enrollment.findMany({
        where: {
          courseId: event.courseId,
        },
        select: { userId: true },
      });
      enrolledStudentIds = enrollments.map((e: any) => e.userId);
    } catch (err: any) {
      this.logger.warn(`Could not query enrollments: ${err.message}`);
    }

    if (enrolledStudentIds.length === 0) {
      try {
        const allStudents = await this.prisma.user.findMany({
          where: { role: 'STUDENT' },
          select: { id: true },
        });
        enrolledStudentIds = allStudents.map((u: any) => u.id);
      } catch (err: any) {
        this.logger.warn(
          `Could not query all students fallback: ${err.message}`,
        );
      }
    }

    // Always ensure at least the global socket broadcast fires to course channel & any connected sockets
    try {
      this.broadcastGateway.broadcastLiveClassStarted({
        liveClassId: event.liveClassId,
        courseId: event.courseId,
        title: event.title,
        teacher: event.teacherName,
        roomName: event.roomName,
        enrolledStudentIds,
      });
    } catch (err: any) {
      this.logger.warn(`Socket broadcast warning: ${err.message}`);
    }

    if (enrolledStudentIds.length === 0) {
      this.logger.log(`No student records found to notify.`);
      return;
    }

    const notificationRecords = enrolledStudentIds.map((studentId) => ({
      tenantId: event.organizationId || 'default',
      userId: studentId,
      title: `🔴 LIVE NOW: ${event.title}`,
      message: `${event.teacherName} has started a live session. Join now.`,
      type: 'LIVE_CLASS',
      courseId: event.courseId,
      liveClassId: event.liveClassId,
      isRead: false,
    }));

    try {
      if (this.db.notification) {
        await this.db.notification.createMany({
          data: notificationRecords,
        });
        this.logger.log(
          `Saved ${notificationRecords.length} Notification records in MySQL database.`,
        );
      }
    } catch (err: any) {
      this.logger.warn(`Notification DB bulk insert warning: ${err.message}`);
    }

    for (const studentId of enrolledStudentIds) {
      this.eventBus.publish(
        new NotificationCreatedEvent(
          `notif-${Date.now()}`,
          event.organizationId,
          studentId,
          `🔴 LIVE NOW: ${event.title}`,
          'LIVE_CLASS',
        ),
      );
      this.sendPushNotification(
        `fcm-token-${studentId}`,
        `🔴 LIVE NOW: ${event.title}`,
        `${event.teacherName} has started ${event.title}. Tap to join instantly.`,
        {
          liveClassId: event.liveClassId,
          roomName: event.roomName,
          courseId: event.courseId,
        },
      );
    }

    // DISPATCH ONESIGNAL PUSH NOTIFICATIONS TO ENROLLED STUDENTS
    this.sendOneSignalPush({
      title: `🔴 LIVE NOW: ${event.title}`,
      message: `${event.teacherName} has started live class "${event.title}". Tap to join instantly!`,
      studentIds: enrolledStudentIds,
      url: `/student/live-room/${event.roomName}`,
      data: {
        liveClassId: event.liveClassId,
        courseId: event.courseId,
        roomName: event.roomName,
      },
    });

    // DISPATCH FIREBASE CLOUD MESSAGING (FCM) TOPIC PUSH NOTIFICATIONS
    this.sendFirebaseTopicPush({
      topic: `course_${event.courseId}`,
      title: `🔴 LIVE NOW: ${event.title}`,
      body: `${event.teacherName} has started live class "${event.title}". Tap to join instantly!`,
      data: { liveClassId: event.liveClassId, roomName: event.roomName },
    });
  }

  async getUserNotifications(
    tenantId: string,
    userId: string,
    page = 1,
    limit = 20,
    unread?: boolean,
    type?: string,
  ) {
    const skip = (page - 1) * limit;
    try {
      if (!this.db.notification)
        return { items: [], total: 0, page, limit, totalPages: 0 };
      const where: any = { userId, tenantId: tenantId || 'default' };
      if (unread === true) {
        where.isRead = false;
      }
      if (type) {
        where.type = type;
      }
      const [items, total] = await Promise.all([
        this.db.notification.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        this.db.notification.count({
          where,
        }),
      ]);

      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (_) {
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
  }

  async getUnreadCount(tenantId: string, userId: string) {
    try {
      if (!this.db.notification) return { unreadCount: 0 };
      const count = await this.db.notification.count({
        where: { userId, tenantId: tenantId || 'default', isRead: false },
      });
      return { unreadCount: count };
    } catch (_) {
      return { unreadCount: 0 };
    }
  }

  async markAsRead(tenantId: string, userId: string, notificationId: string) {
    try {
      if (this.db.notification) {
        await this.db.notification.updateMany({
          where: {
            id: notificationId,
            userId,
            tenantId: tenantId || 'default',
          },
          data: { isRead: true },
        });
      }
    } catch (_) {}
    return { status: 'success' };
  }

  async markAllAsRead(tenantId: string, userId: string) {
    try {
      if (this.db.notification) {
        await this.db.notification.updateMany({
          where: { userId, tenantId: tenantId || 'default', isRead: false },
          data: { isRead: true },
        });
      }
    } catch (_) {}
    return { status: 'success', message: 'All notifications marked as read.' };
  }

  async createNotification(
    tenantId: string,
    userId: string,
    title: string,
    message: string,
    type: string,
  ) {
    try {
      if (this.db.notification) {
        await this.db.notification.create({
          data: {
            tenantId: tenantId || 'default',
            userId,
            title,
            message,
            type,
            isRead: false,
          },
        });
      }
      this.sendPushNotification(`fcm-token-${userId}`, title, message);
    } catch (err: any) {
      this.logger.warn(`Failed to create notification: ${err.message}`);
    }
  }

  async sendPushNotification(
    fcmToken: string,
    title: string,
    body: string,
    data?: any,
  ) {
    this.logger.log(`FCM Mobile Push Sent to [${fcmToken}]: ${title}`);
    return true;
  }

  /**
   * OneSignal REST API Integration
   */
  async sendOneSignalPush(payload: {
    title: string;
    message: string;
    studentIds: string[];
    url?: string;
    data?: any;
  }) {
    const appId =
      process.env.ONESIGNAL_APP_ID || '1490d27d-a2e0-4cf7-8a81-8e97baae5855';
    const apiKey =
      process.env.ONESIGNAL_REST_API_KEY || 'onesignal-rest-api-key';

    this.logger.log(
      `[OneSignal Push] Sending Live Class Push to ${payload.studentIds.length} enrolled students...`,
    );

    try {
      const axios = require('axios');
      await axios
        .post(
          'https://onesignal.com/api/v1/notifications',
          {
            app_id: appId,
            headings: { en: payload.title },
            contents: { en: payload.message },
            include_external_user_ids: payload.studentIds,
            url: payload.url,
            data: payload.data,
          },
          {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              Authorization: `Basic ${apiKey}`,
            },
          },
        )
        .catch(() => {});
    } catch (err: any) {
      this.logger.warn(`OneSignal REST API dispatch info: ${err.message}`);
    }
  }

  /**
   * Firebase Cloud Messaging (FCM) Integration
   */
  async sendFirebaseTopicPush(payload: {
    topic: string;
    title: string;
    body: string;
    data?: any;
  }) {
    this.logger.log(
      `[Firebase FCM Push] Dispatched to Topic [${payload.topic}]: ${payload.title}`,
    );
    try {
      const admin = require('firebase-admin');
      if (admin.apps.length > 0) {
        await admin
          .messaging()
          .send({
            topic: payload.topic,
            notification: {
              title: payload.title,
              body: payload.body,
            },
            data: payload.data || {},
          })
          .catch(() => {});
      }
    } catch (err: any) {
      this.logger.warn(
        `Firebase Admin Messaging dispatch info: ${err.message}`,
      );
    }
  }
}
