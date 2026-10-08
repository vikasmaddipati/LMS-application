import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';

@Processor('webinar')
export class WebinarReminderProcessor {
  private readonly logger = new Logger(WebinarReminderProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  @Process('reminder-24h')
  async handle24hReminder(job: Job) {
    await this.processReminder(
      job.data.webinarId,
      '24H',
      '⏰ Webinar Tomorrow: {title}',
      'Your registered webinar is tomorrow at {time}.',
    );
  }

  @Process('reminder-1h')
  async handle1hReminder(job: Job) {
    await this.processReminder(
      job.data.webinarId,
      '1H',
      '🔔 Starting in 1 hour: {title}',
      'Your registered webinar starts in exactly one hour.',
    );
  }

  @Process('reminder-10m')
  async handle10mReminder(job: Job) {
    await this.processReminder(
      job.data.webinarId,
      '10M',
      '🔔 Starting in 10 minutes: {title}',
      'Get ready! Your webinar is starting in 10 minutes.',
    );
  }

  @Process('post-webinar')
  async handlePostWebinar(job: Job) {
    const { webinarId, tenantId, title } = job.data;
    this.logger.log(`Processing post-webinar job for ${webinarId}`);

    const registrations = await this.prisma.webinarRegistration.findMany({
      where: { webinarId, registrationStatus: 'REGISTERED' },
    });

    let attendedCount = 0;
    let absentCount = 0;

    for (const reg of registrations) {
      if (reg.attendanceStatus === 'ATTENDED') {
        await this.notificationService.createNotification(
          tenantId,
          reg.userId,
          `🙏 Thanks for attending: ${title}`,
          `We hope you enjoyed the webinar!`,
          'WEBINAR_THANK_YOU',
        );
        attendedCount++;
      } else if (reg.attendanceStatus === 'ABSENT') {
        await this.notificationService.createNotification(
          tenantId,
          reg.userId,
          `📝 You missed: ${title}`,
          `We missed you at the webinar! Keep an eye out for the recording.`,
          'WEBINAR_MISSED',
        );
        absentCount++;
      }
    }

    await this.prisma.webinarAutomationLog.create({
      data: {
        webinarId,
        eventType: 'POST_WEBINAR_FOLLOWUP',
        status: 'SUCCESS',
        details: `Notified ${attendedCount} attended, ${absentCount} absent`,
      },
    });
  }

  // ── INTERNAL ───────────────────────────────────────────────────────────

  private async processReminder(
    webinarId: string,
    reminderType: string,
    titleTemplate: string,
    bodyTemplate: string,
  ) {
    this.logger.log(
      `Processing ${reminderType} reminder for webinar ${webinarId}`,
    );

    const webinar = await this.prisma.webinar.findUnique({
      where: { id: webinarId },
    });
    if (!webinar) {
      this.logger.warn(
        `Webinar ${webinarId} not found for ${reminderType} reminder.`,
      );
      return;
    }

    if (['CANCELLED', 'COMPLETED', 'POSTPONED'].includes(webinar.status)) {
      this.logger.log(
        `Skipping ${reminderType} reminder for webinar ${webinarId} (Status: ${webinar.status})`,
      );
      return;
    }

    const registrants = await this.prisma.webinarRegistration.findMany({
      where: { webinarId, registrationStatus: 'REGISTERED' },
    });

    let sentCount = 0;
    const timeString = webinar.scheduledDate.toLocaleString();

    for (const reg of registrants) {
      // Check idempotency
      const existingReminder = await this.prisma.webinarReminder.findUnique({
        where: {
          webinarId_userId_reminderType: {
            webinarId,
            userId: reg.userId,
            reminderType,
          },
        },
      });

      if (!existingReminder) {
        await this.notificationService.createNotification(
          webinar.tenantId,
          reg.userId,
          titleTemplate.replace('{title}', webinar.title),
          bodyTemplate.replace('{time}', timeString),
          `WEBINAR_REMINDER_${reminderType}`,
        );

        await this.prisma.webinarReminder.create({
          data: {
            webinarId,
            userId: reg.userId,
            reminderType,
          },
        });
        sentCount++;
      }
    }

    await this.prisma.webinarAutomationLog.create({
      data: {
        webinarId,
        eventType: `REMINDER_${reminderType}`,
        status: 'SUCCESS',
        details: `Sent to ${sentCount} users`,
      },
    });
  }
}
