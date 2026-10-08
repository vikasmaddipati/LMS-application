import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { EventBusService } from '../common/events/event-bus.service';
import { NotificationService } from '../notification/notification.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  WebinarCreatedEvent,
  WebinarRegistrationEvent,
  WebinarStartedEvent,
  WebinarEndedEvent,
  WebinarCancelledEvent,
  WebinarRescheduledEvent,
  WebinarRecordingAvailableEvent,
} from './webinar-domain-events';

@Injectable()
export class WebinarAutomationService {
  private readonly logger = new Logger(WebinarAutomationService.name);

  constructor(
    @InjectQueue('webinar') private readonly webinarQueue: Queue,
    private readonly eventBus: EventBusService,
    private readonly notificationService: NotificationService,
    private readonly prisma: PrismaService,
  ) {
    this.subscribeToEvents();
  }

  private subscribeToEvents() {
    this.eventBus
      .ofType(WebinarCreatedEvent)
      .subscribe((event) => this.handleWebinarCreated(event));
    this.eventBus
      .ofType(WebinarRegistrationEvent)
      .subscribe((event) => this.handleRegistration(event));
    this.eventBus
      .ofType(WebinarStartedEvent)
      .subscribe((event) => this.handleWebinarStarted(event));
    this.eventBus
      .ofType(WebinarEndedEvent)
      .subscribe((event) => this.handleWebinarEnded(event));
    this.eventBus
      .ofType(WebinarCancelledEvent)
      .subscribe((event) => this.handleWebinarCancelled(event));
    this.eventBus
      .ofType(WebinarRescheduledEvent)
      .subscribe((event) => this.handleWebinarRescheduled(event));
    this.eventBus
      .ofType(WebinarRecordingAvailableEvent)
      .subscribe((event) => this.handleRecordingAvailable(event));
  }

  // ── EVENT HANDLERS ─────────────────────────────────────────────────────

  private async handleWebinarCreated(event: WebinarCreatedEvent) {
    this.logger.log(`Handling WebinarCreatedEvent for ${event.webinarId}`);
    await this.scheduleReminders(event.webinarId, event.scheduledDate);
  }

  private async handleRegistration(event: WebinarRegistrationEvent) {
    this.logger.log(
      `Handling RegistrationEvent for user ${event.userId} / webinar ${event.webinarId}`,
    );

    // Send immediate confirmation
    await this.notificationService.createNotification(
      event.tenantId,
      event.userId,
      `✅ Registration Confirmed: ${event.webinarTitle}`,
      `You are successfully registered for the webinar scheduled at ${event.scheduledDate.toLocaleString()}. Ref ID: ${event.referenceId}.`,
      'WEBINAR_REGISTRATION',
    );
  }

  private async handleWebinarStarted(event: WebinarStartedEvent) {
    this.logger.log(`Handling WebinarStartedEvent for ${event.webinarId}`);

    // Get all registrants
    const registrants = await this.prisma.webinarRegistration.findMany({
      where: { webinarId: event.webinarId, registrationStatus: 'REGISTERED' },
    });

    // Send "LIVE NOW" push
    for (const reg of registrants) {
      await this.notificationService.createNotification(
        event.tenantId,
        reg.userId,
        `🔴 LIVE NOW: ${event.title}`,
        `The webinar is live. Click to join now!`,
        'WEBINAR_LIVE',
      );
    }

    await this.logAutomation(
      event.webinarId,
      'WEBINAR_START_NOTIFIED',
      'SUCCESS',
      `Notified ${registrants.length} users`,
    );
  }

  private async handleWebinarEnded(event: WebinarEndedEvent) {
    this.logger.log(`Handling WebinarEndedEvent for ${event.webinarId}`);

    // Queue post-webinar job (runs 1 hour after end)
    try {
      await this.webinarQueue.add(
        'post-webinar',
        {
          webinarId: event.webinarId,
          tenantId: event.tenantId,
          title: event.title,
        },
        { delay: 3600000 },
      ); // 1 hour
    } catch (err: any) {
      this.logger.warn(`Could not enqueue post-webinar job: ${err.message}`);
    }
  }

  private async handleWebinarCancelled(event: WebinarCancelledEvent) {
    this.logger.log(`Handling WebinarCancelledEvent for ${event.webinarId}`);

    // Cancel all queued reminder jobs
    try {
      const jobs = await this.webinarQueue.getJobs(['delayed', 'waiting']);
      for (const job of jobs) {
        if (
          job.data.webinarId === event.webinarId &&
          job.name.startsWith('reminder-')
        ) {
          await job.remove();
        }
      }
    } catch (err: any) {
      this.logger.warn(`Could not cancel queued webinar jobs: ${err.message}`);
    }

    const registrants = await this.prisma.webinarRegistration.findMany({
      where: { webinarId: event.webinarId, registrationStatus: 'REGISTERED' },
    });

    for (const reg of registrants) {
      await this.notificationService.createNotification(
        event.tenantId,
        reg.userId,
        `❌ Webinar Cancelled: ${event.title}`,
        `The webinar has been cancelled.${event.reason ? ' Reason: ' + event.reason : ''}`,
        'WEBINAR_CANCELLED',
      );
    }
  }

  private async handleWebinarRescheduled(event: WebinarRescheduledEvent) {
    this.logger.log(`Handling WebinarRescheduledEvent for ${event.webinarId}`);

    // Cancel old jobs
    const jobs = await this.webinarQueue.getJobs(['delayed', 'waiting']);
    for (const job of jobs) {
      if (
        job.data.webinarId === event.webinarId &&
        job.name.startsWith('reminder-')
      ) {
        await job.remove();
      }
    }

    // Schedule new jobs
    await this.scheduleReminders(event.webinarId, event.newDate);

    // Notify registrants
    const registrants = await this.prisma.webinarRegistration.findMany({
      where: { webinarId: event.webinarId, registrationStatus: 'REGISTERED' },
    });

    for (const reg of registrants) {
      await this.notificationService.createNotification(
        event.tenantId,
        reg.userId,
        `📅 Webinar Rescheduled: ${event.title}`,
        `The webinar is now scheduled for ${event.newDate.toLocaleString()}.`,
        'WEBINAR_RESCHEDULED',
      );
    }
  }

  private async handleRecordingAvailable(
    event: WebinarRecordingAvailableEvent,
  ) {
    this.logger.log(`Handling RecordingAvailableEvent for ${event.webinarId}`);

    const registrants = await this.prisma.webinarRegistration.findMany({
      where: { webinarId: event.webinarId, attendanceStatus: 'ATTENDED' },
    });

    for (const reg of registrants) {
      await this.notificationService.createNotification(
        event.tenantId,
        reg.userId,
        `🎬 Recording Ready: ${event.title}`,
        `The recording for the webinar you attended is now available.`,
        'WEBINAR_RECORDING',
      );
    }
  }

  // ── HELPERS ────────────────────────────────────────────────────────────

  private async scheduleReminders(webinarId: string, scheduledDate: Date) {
    const timeNow = new Date().getTime();
    const startTime = scheduledDate.getTime();

    try {
      // 24 Hour Reminder
      const t24h = startTime - 24 * 60 * 60 * 1000;
      if (t24h > timeNow) {
        await this.webinarQueue.add(
          'reminder-24h',
          { webinarId },
          { delay: t24h - timeNow },
        );
      }

      // 1 Hour Reminder
      const t1h = startTime - 60 * 60 * 1000;
      if (t1h > timeNow) {
        await this.webinarQueue.add(
          'reminder-1h',
          { webinarId },
          { delay: t1h - timeNow },
        );
      }

      // 10 Minute Reminder
      const t10m = startTime - 10 * 60 * 1000;
      if (t10m > timeNow) {
        await this.webinarQueue.add(
          'reminder-10m',
          { webinarId },
          { delay: t10m - timeNow },
        );
      }
    } catch (err: any) {
      this.logger.warn(`Could not schedule Bull reminder jobs: ${err.message}`);
    }
  }

  private async logAutomation(
    webinarId: string,
    eventType: string,
    status: string,
    details?: string,
  ) {
    try {
      await this.prisma.webinarAutomationLog.create({
        data: { webinarId, eventType, status, details },
      });
    } catch (e) {
      this.logger.error(`Failed to log automation: ${e.message}`);
    }
  }
}
