import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventBusService } from '../common/events/event-bus.service';
import {
  StudentJoinedLiveClassEvent,
  StudentLeftLiveClassEvent,
  AttendanceRecordedEvent,
} from '../common/events/domain-events';

@Injectable()
export class AttendanceService {
  private readonly logger = new Logger(AttendanceService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBusService,
  ) {
    // Listen to StudentJoinedLiveClassEvent domain event
    this.eventBus.ofType(StudentJoinedLiveClassEvent).subscribe((event) => {
      this.handleStudentJoined(event);
    });

    // Listen to StudentLeftLiveClassEvent domain event
    this.eventBus.ofType(StudentLeftLiveClassEvent).subscribe((event) => {
      this.handleStudentLeft(event);
    });
  }

  async recordStudentJoin(
    tenantId: string,
    studentId: string,
    liveClassId: string,
    device?: string,
    network?: string,
  ) {
    const event = new StudentJoinedLiveClassEvent(
      studentId,
      liveClassId,
      tenantId || 'default',
      new Date(),
      device,
      network,
    );
    this.eventBus.publish(event);

    return {
      status: 'success',
      message: 'Join event published.',
      joinedAt: event.joinedAt,
    };
  }

  async recordStudentLeave(
    tenantId: string,
    studentId: string,
    liveClassId: string,
    durationSeconds?: number,
  ) {
    const event = new StudentLeftLiveClassEvent(
      studentId,
      liveClassId,
      tenantId || 'default',
      new Date(),
      durationSeconds || 0,
    );
    this.eventBus.publish(event);

    return {
      status: 'success',
      message: 'Leave event published.',
      leftAt: event.leftAt,
    };
  }

  private async handleStudentJoined(event: StudentJoinedLiveClassEvent) {
    try {
      await this.prisma.sessionAttendance.create({
        data: {
          sessionId: event.liveClassId,
          userId: event.studentId,
          joinedAt: event.joinedAt,
        },
      });
      this.logger.log(`SessionAttendance recorded for student ${event.studentId} in class ${event.liveClassId}`);
    } catch (err: any) {
      this.logger.warn(`SessionAttendance DB warning: ${err.message}`);
    }
  }

  private async handleStudentLeft(event: StudentLeftLiveClassEvent) {
    try {
      const attendance = await this.prisma.sessionAttendance.findFirst({
        where: { sessionId: event.liveClassId, userId: event.studentId },
        orderBy: { joinedAt: 'desc' },
      });

      if (attendance) {
        const duration = event.durationSeconds || Math.max(0, Math.floor((event.leftAt.getTime() - attendance.joinedAt.getTime()) / 1000));
        await this.prisma.sessionAttendance.update({
          where: { id: attendance.id },
          data: {
            leftAt: event.leftAt,
            durationSeconds: duration,
          },
        });

        this.eventBus.publish(
          new AttendanceRecordedEvent(attendance.id, event.studentId, event.liveClassId, duration),
        );
        this.logger.log(`SessionAttendance updated for student ${event.studentId}: ${duration}s`);
      }
    } catch (err: any) {
      this.logger.warn(`SessionAttendance update warning: ${err.message}`);
    }
  }

  async getStudentAttendanceHistory(tenantId: string, studentId: string) {
    try {
      return await this.prisma.sessionAttendance.findMany({
        where: { userId: studentId },
        include: { session: true },
        orderBy: { joinedAt: 'desc' },
      });
    } catch (_) {
      return [];
    }
  }

  async getInstructorAttendanceOverview(tenantId: string) {
    try {
      const totalSessions = await this.prisma.liveSession.count({ where: { tenantId: tenantId || 'default' } });
      const totalAttendance = await this.prisma.sessionAttendance.count();
      return { totalSessions, totalAttendance };
    } catch (_) {
      return { totalSessions: 0, totalAttendance: 0 };
    }
  }
}
