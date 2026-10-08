import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { EventBusService } from '../../common/events/event-bus.service';
import { StudentEnrolledEvent } from '../../common/events/domain-events';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CommunityEnrollmentListener implements OnModuleInit {
  private readonly logger = new Logger(CommunityEnrollmentListener.name);

  constructor(
    private readonly eventBus: EventBusService,
    private readonly prisma: PrismaService,
  ) {}

  onModuleInit() {
    this.eventBus.ofType(StudentEnrolledEvent).subscribe((event) => {
      this.handleStudentEnrolled(event).catch((err) =>
        this.logger.error(
          `Error handling StudentEnrolledEvent: ${err.message}`,
          err.stack,
        ),
      );
    });
  }

  private async handleStudentEnrolled(event: StudentEnrolledEvent) {
    this.logger.log(
      `Student ${event.studentId} enrolled in course ${event.courseId}. Connecting to community...`,
    );

    // We will look for an existing STUDY_GROUP type CommunityRoom for this course/instructor.
    if (!event.instructorId) {
      this.logger.warn(
        `No instructor ID provided in enrollment event for course ${event.courseId}. Skipping community connection.`,
      );
      return;
    }

    const roomName = `Course Chat: ${event.courseTitle || event.courseId}`;

    let room = await this.prisma.communityRoom.findFirst({
      where: {
        tenantId: event.organizationId || 'default',
        createdById: event.instructorId,
        type: 'STUDY_GROUP',
        name: roomName,
      },
    });

    if (!room) {
      this.logger.log(
        `Creating new CommunityRoom for course ${event.courseId}`,
      );
      room = await this.prisma.communityRoom.create({
        data: {
          tenantId: event.organizationId || 'default',
          name: roomName,
          type: 'STUDY_GROUP',
          createdById: event.instructorId,
        },
      });

      // Add instructor as the HOST
      await this.prisma.roomMember.create({
        data: {
          roomId: room.id,
          userId: event.instructorId,
          role: 'HOST',
        },
      });
    }

    // Add student to the room
    const existingMember = await this.prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId: event.studentId,
        },
      },
    });

    if (!existingMember) {
      await this.prisma.roomMember.create({
        data: {
          roomId: room.id,
          userId: event.studentId,
          role: 'MEMBER',
        },
      });
      this.logger.log(
        `Added student ${event.studentId} to CommunityRoom ${room.id}`,
      );
    } else {
      this.logger.log(
        `Student ${event.studentId} is already in CommunityRoom ${room.id}`,
      );
    }
  }
}
