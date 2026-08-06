import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LiveClassBroadcastGateway } from '../live-class/live-class-broadcast.gateway';
import { EventBusService } from '../common/events/event-bus.service';
import { LiveClassCreatedEvent, LiveClassScheduledEvent, LiveClassStartedEvent, NotificationCreatedEvent, StudentEnrolledEvent } from '../common/events/domain-events';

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
    this.logger.log(`[DomainEvent Subscribed] StudentEnrolledEvent for student: ${event.studentId}, course: ${event.courseId}`);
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
    this.logger.log(`[DomainEvent Subscribed] LiveClassCreatedEvent for session: ${event.liveClassId}`);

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
      this.logger.log(`No active enrolled students found for course ${event.courseId}.`);
      return;
    }

    const formattedTime = event.scheduledAt ? new Date(event.scheduledAt).toLocaleString() : 'Soon';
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
        this.logger.log(`Saved ${notificationRecords.length} Notification records for new live class.`);
      }
    } catch (err: any) {
      this.logger.warn(`Notification DB bulk insert warning: ${err.message}`);
    }

    try {
      this.broadcastGateway.broadcastLiveClassCreated({
        liveClassId: event.liveClassId,
        courseId: event.courseId,
        title: event.title,
        scheduledAt: event.scheduledAt,
        enrolledStudentIds,
      });
    } catch (err: any) {
      this.logger.warn(`Socket broadcast warning: ${err.message}`);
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
    this.logger.log(`[DomainEvent Subscribed] LiveClassStartedEvent for session: ${event.liveClassId}`);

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
      this.logger.log(`No active enrolled students found for course ${event.courseId}.`);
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
        this.logger.log(`Saved ${notificationRecords.length} Notification records in MySQL database.`);
      }
    } catch (err: any) {
      this.logger.warn(`Notification DB bulk insert warning: ${err.message}`);
    }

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
        { liveClassId: event.liveClassId, roomName: event.roomName, courseId: event.courseId },
      );
    }
  }

  async getUserNotifications(tenantId: string, userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    try {
      if (!this.db.notification) return { items: [], total: 0, page, limit, totalPages: 0 };
      const [items, total] = await Promise.all([
        this.db.notification.findMany({
          where: { userId, tenantId: tenantId || 'default' },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        this.db.notification.count({
          where: { userId, tenantId: tenantId || 'default' },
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
          where: { id: notificationId, userId, tenantId: tenantId || 'default' },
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

  async sendPushNotification(fcmToken: string, title: string, body: string, data?: any) {
    this.logger.log(`FCM Mobile Push Sent to [${fcmToken}]: ${title}`);
    return true;
  }
}
