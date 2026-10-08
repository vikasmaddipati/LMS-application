import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessToken } from 'livekit-server-sdk';
import { EventBusService } from '../common/events/event-bus.service';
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
export class WebinarService {
  private readonly logger = new Logger(WebinarService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventBus: EventBusService,
  ) {}

  private get db(): any {
    return this.prisma;
  }

  // ── helpers ────────────────────────────────────────────────────────────
  private generateSlug(title: string): string {
    return `${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  }

  private generateReferenceId(): string {
    return `WBR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  }

  private assertAdminOrInstructor(role: string) {
    if (!['SUPER_ADMIN', 'ADMIN', 'INSTRUCTOR', 'TEACHER'].includes(role)) {
      throw new ForbiddenException(
        'Only administrators or instructors can perform this action.',
      );
    }
  }

  // ── CREATE ─────────────────────────────────────────────────────────────
  async createWebinar(
    tenantId: string,
    userId: string,
    role: string,
    dto: {
      title: string;
      description?: string;
      scheduledDate: string;
      startTime: string;
      endTime: string;
      timezone?: string;
      hostId?: string;
      maxParticipants?: number;
      registrationDeadline?: string;
      joiningUrl?: string;
      status?: string;
    },
  ) {
    this.assertAdminOrInstructor(role);

    const tenant = tenantId || 'default';
    const slug = this.generateSlug(dto.title);
    const scheduledDate = new Date(dto.scheduledDate);
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time.');
    }

    if (dto.registrationDeadline) {
      const deadline = new Date(dto.registrationDeadline);
      if (deadline > startTime) {
        throw new BadRequestException(
          'Registration deadline must be before the webinar start time.',
        );
      }
    }

    try {
      const webinar = await this.db.webinar.create({
        data: {
          tenantId: tenant,
          title: dto.title,
          slug,
          description: dto.description || '',
          scheduledDate,
          startTime,
          endTime,
          timezone: dto.timezone || 'Asia/Kolkata',
          hostId: dto.hostId || userId,
          maxParticipants: dto.maxParticipants || null,
          registrationDeadline: dto.registrationDeadline
            ? new Date(dto.registrationDeadline)
            : null,
          joiningUrl: dto.joiningUrl || null,
          status: dto.status || 'DRAFT',
          createdById: userId,
        },
      });

      this.eventBus.publish(
        new WebinarCreatedEvent(
          webinar.id,
          tenant,
          dto.title,
          dto.hostId || userId,
          scheduledDate,
          startTime,
          dto.timezone || 'Asia/Kolkata',
        ),
      );

      this.logger.log(`Webinar created: ${webinar.id} - ${dto.title}`);
      return webinar;
    } catch (err: any) {
      this.logger.error(`Failed to create webinar: ${err.message}`);
      throw new BadRequestException(`Failed to create webinar: ${err.message}`);
    }
  }

  // ── UPDATE ─────────────────────────────────────────────────────────────
  async updateWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
    dto: any,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';

    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (['LIVE', 'COMPLETED'].includes(webinar.status)) {
      throw new BadRequestException(
        'Cannot update a live or completed webinar.',
      );
    }

    const updateData: any = {};
    if (dto.title) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.scheduledDate)
      updateData.scheduledDate = new Date(dto.scheduledDate);
    if (dto.startTime) updateData.startTime = new Date(dto.startTime);
    if (dto.endTime) updateData.endTime = new Date(dto.endTime);
    if (dto.timezone) updateData.timezone = dto.timezone;
    if (dto.hostId) updateData.hostId = dto.hostId;
    if (dto.maxParticipants !== undefined)
      updateData.maxParticipants = dto.maxParticipants;
    if (dto.registrationDeadline !== undefined) {
      updateData.registrationDeadline = dto.registrationDeadline
        ? new Date(dto.registrationDeadline)
        : null;
    }
    if (dto.joiningUrl !== undefined) updateData.joiningUrl = dto.joiningUrl;
    if (dto.status) updateData.status = dto.status;

    try {
      const updated = await this.db.webinar.update({
        where: { id },
        data: updateData,
      });
      this.logger.log(`Webinar updated: ${id}`);
      return updated;
    } catch (err: any) {
      this.logger.error(`Failed to update webinar: ${err.message}`);
      throw new BadRequestException(`Failed to update webinar: ${err.message}`);
    }
  }

  // ── DELETE ─────────────────────────────────────────────────────────────
  async deleteWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (webinar.status === 'LIVE') {
      throw new BadRequestException(
        'Cannot delete a live webinar. End it first.',
      );
    }

    await this.db.webinar.delete({ where: { id } });
    this.logger.log(`Webinar deleted: ${id}`);
    return { status: 'success', message: 'Webinar deleted.' };
  }

  // ── CANCEL ─────────────────────────────────────────────────────────────
  async cancelWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
    reason?: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (['COMPLETED', 'CANCELLED'].includes(webinar.status)) {
      throw new BadRequestException(
        `Webinar is already ${webinar.status.toLowerCase()}.`,
      );
    }

    await this.db.webinar.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    this.eventBus.publish(
      new WebinarCancelledEvent(id, tenant, webinar.title, reason || null),
    );
    this.logger.log(`Webinar cancelled: ${id}`);
    return {
      status: 'success',
      message: 'Webinar cancelled. Registrants will be notified.',
    };
  }

  // ── RESCHEDULE ─────────────────────────────────────────────────────────
  async rescheduleWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
    dto: {
      scheduledDate: string;
      startTime: string;
      endTime: string;
      timezone?: string;
    },
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (['LIVE', 'COMPLETED'].includes(webinar.status)) {
      throw new BadRequestException(
        'Cannot reschedule a live or completed webinar.',
      );
    }

    const newDate = new Date(dto.scheduledDate);
    const newStart = new Date(dto.startTime);
    const newEnd = new Date(dto.endTime);

    if (newEnd <= newStart)
      throw new BadRequestException('End time must be after start time.');

    await this.db.webinar.update({
      where: { id },
      data: {
        scheduledDate: newDate,
        startTime: newStart,
        endTime: newEnd,
        timezone: dto.timezone || webinar.timezone,
        status: 'SCHEDULED',
      },
    });

    this.eventBus.publish(
      new WebinarRescheduledEvent(
        id,
        tenant,
        webinar.title,
        newDate,
        newStart,
        dto.timezone || webinar.timezone,
      ),
    );

    this.logger.log(`Webinar rescheduled: ${id}`);
    return {
      status: 'success',
      message: 'Webinar rescheduled. Registrants will be notified.',
    };
  }

  // ── DUPLICATE ──────────────────────────────────────────────────────────
  async duplicateWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const original = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!original) throw new NotFoundException('Webinar not found.');

    const slug = this.generateSlug(`${original.title} Copy`);
    const copy = await this.db.webinar.create({
      data: {
        tenantId: tenant,
        title: `${original.title} (Copy)`,
        slug,
        description: original.description,
        scheduledDate: original.scheduledDate,
        startTime: original.startTime,
        endTime: original.endTime,
        timezone: original.timezone,
        hostId: original.hostId,
        maxParticipants: original.maxParticipants,
        joiningUrl: original.joiningUrl,
        status: 'DRAFT',
        createdById: userId,
      },
    });

    this.logger.log(`Webinar duplicated: ${id} → ${copy.id}`);
    return copy;
  }

  // ── GET / LIST ─────────────────────────────────────────────────────────
  async getWebinar(tenantId: string, id: string) {
    const tenant = tenantId || 'default';
    try {
      const webinar = await this.db.webinar.findFirst({
        where: { id, tenantId: tenant },
        include: {
          host: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          createdBy: { select: { id: true, firstName: true, lastName: true } },
          presenters: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          _count: { select: { registrations: true } },
        },
      });
      if (!webinar) throw new NotFoundException('Webinar not found.');
      return webinar;
    } catch (err: any) {
      if (err instanceof NotFoundException) throw err;
      this.logger.warn(`getWebinar fallback: ${err.message}`);
      throw new NotFoundException('Webinar not found.');
    }
  }

  async listWebinars(
    tenantId: string,
    role: string,
    filters?: {
      status?: string;
      page?: number;
      limit?: number;
      search?: string;
    },
  ) {
    const tenant = tenantId || 'default';
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { tenantId: tenant };
    if (filters?.status) where.status = filters.status;
    if (filters?.search) {
      where.title = { contains: filters.search };
    }

    try {
      const [items, total] = await Promise.all([
        this.db.webinar.findMany({
          where,
          include: {
            host: { select: { id: true, firstName: true, lastName: true } },
            _count: { select: { registrations: true } },
          },
          orderBy: { scheduledDate: 'desc' },
          skip,
          take: limit,
        }),
        this.db.webinar.count({ where }),
      ]);

      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (err: any) {
      this.logger.warn(`listWebinars error: ${err.message}`);
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
  }

  // ── STATUS TRANSITIONS ─────────────────────────────────────────────────
  async openRegistration(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (!['DRAFT', 'SCHEDULED'].includes(webinar.status)) {
      throw new BadRequestException(
        'Can only open registration for draft or scheduled webinars.',
      );
    }
    await this.db.webinar.update({
      where: { id },
      data: { status: 'REGISTRATION_OPEN' },
    });
    return { status: 'success', message: 'Registration is now open.' };
  }

  async generateWebinarToken(
    tenantId: string,
    userId: string,
    role: string,
    webinarId: string,
  ) {
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id: webinarId, tenantId: tenant },
      include: { host: true, presenters: true },
    });

    if (!webinar) throw new NotFoundException('Webinar not found.');

    const isHost = webinar.hostId === userId || role === 'ADMIN';
    const isPresenter = webinar.presenters?.some(
      (p: any) => p.userId === userId,
    );

    // Determine permissions (Webinar format: only host/presenter can publish)
    const canPublish = isHost || isPresenter;
    const canSubscribe = true;

    // Optional: Validate if student is registered before giving token
    if (!canPublish) {
      const registration = await this.db.webinarRegistration.findFirst({
        where: { webinarId, userId, registrationStatus: 'REGISTERED' },
      });
      if (!registration)
        throw new ForbiddenException('You must register to view this webinar.');
    }

    const apiKey = process.env.LIVEKIT_API_KEY || 'API8KjZFqdXZAny';
    const apiSecret =
      process.env.LIVEKIT_API_SECRET ||
      'ix0TsjkeB3nFun5yGjF48ByMDnY300xx7ieTH7Qskqq';
    const rawServerUrl =
      process.env.LIVEKIT_URL || 'wss://webrtc.hacksinfo.org:15001';
    const serverUrl = rawServerUrl.replace(/\/+$/, '').replace(/\/rtc$/, '');

    let displayName = canPublish ? 'Webinar Presenter' : 'Attendee';
    try {
      const user = await this.db.user.findUnique({ where: { id: userId } });
      if (user) displayName = `${user.firstName} ${user.lastName || ''}`.trim();
    } catch (_) {}

    const roomName = `webinar-${webinarId}`;
    const uniqueIdentity = `${userId}-${Date.now().toString(36).slice(-4)}`;

    const at = new AccessToken(apiKey, apiSecret, {
      identity: uniqueIdentity,
      name: displayName,
      ttl: '4h',
    });

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish,
      canSubscribe,
      canPublishData: canPublish,
      roomAdmin: isHost,
      roomCreate: isHost,
    });

    return {
      token: await at.toJwt(),
      roomName,
      identity: uniqueIdentity,
      serverUrl,
      isHost,
      canPublish,
    };
  }

  async startWebinar(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');
    if (['COMPLETED', 'CANCELLED'].includes(webinar.status)) {
      throw new BadRequestException(
        `Cannot start a ${webinar.status.toLowerCase()} webinar.`,
      );
    }

    await this.db.webinar.update({ where: { id }, data: { status: 'LIVE' } });
    this.eventBus.publish(
      new WebinarStartedEvent(
        id,
        tenant,
        webinar.title,
        webinar.joiningUrl,
        new Date(),
      ),
    );

    this.logger.log(`Webinar started: ${id}`);
    return { status: 'success', message: 'Webinar is now live.' };
  }

  async endWebinar(tenantId: string, userId: string, role: string, id: string) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');

    // Mark absent registrants who never joined
    try {
      await this.db.webinarRegistration.updateMany({
        where: { webinarId: id, attendanceStatus: 'PENDING' },
        data: { attendanceStatus: 'ABSENT' },
      });
    } catch (_) {}

    await this.db.webinar.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });
    this.eventBus.publish(
      new WebinarEndedEvent(
        id,
        tenant,
        webinar.title,
        new Date(),
        webinar.recordingUrl,
      ),
    );

    this.logger.log(`Webinar ended: ${id}`);
    return {
      status: 'success',
      message: 'Webinar completed. Attendance finalized.',
    };
  }

  // ── REGISTRATION ───────────────────────────────────────────────────────
  async registerParticipant(
    tenantId: string,
    userId: string,
    webinarId: string,
  ) {
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id: webinarId, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');

    if (!['REGISTRATION_OPEN', 'SCHEDULED'].includes(webinar.status)) {
      throw new BadRequestException(
        'Registration is not open for this webinar.',
      );
    }

    // Check deadline
    if (
      webinar.registrationDeadline &&
      new Date() > webinar.registrationDeadline
    ) {
      throw new BadRequestException('Registration deadline has passed.');
    }

    // Check capacity
    if (webinar.maxParticipants) {
      const count = await this.db.webinarRegistration.count({
        where: { webinarId, registrationStatus: 'REGISTERED' },
      });
      if (count >= webinar.maxParticipants) {
        throw new BadRequestException('Webinar is at full capacity.');
      }
    }

    // Prevent duplicate
    const existing = await this.db.webinarRegistration.findFirst({
      where: { webinarId, userId },
    });
    if (existing) {
      if (existing.registrationStatus === 'REGISTERED') {
        throw new ConflictException(
          'You are already registered for this webinar.',
        );
      }
      // Re-register if previously cancelled
      const updated = await this.db.webinarRegistration.update({
        where: { id: existing.id },
        data: { registrationStatus: 'REGISTERED', attendanceStatus: 'PENDING' },
      });
      return updated;
    }

    const referenceId = this.generateReferenceId();
    const registration = await this.db.webinarRegistration.create({
      data: {
        webinarId,
        userId,
        referenceId,
        registrationStatus: 'REGISTERED',
        attendanceStatus: 'PENDING',
      },
    });

    // Publish event for automation
    this.eventBus.publish(
      new WebinarRegistrationEvent(
        webinarId,
        tenant,
        userId,
        webinar.title,
        webinar.scheduledDate,
        webinar.startTime,
        webinar.timezone,
        webinar.joiningUrl,
        referenceId,
      ),
    );

    this.logger.log(`User ${userId} registered for webinar ${webinarId}`);
    return registration;
  }

  async cancelRegistration(
    tenantId: string,
    userId: string,
    webinarId: string,
  ) {
    const tenant = tenantId || 'default';
    const registration = await this.db.webinarRegistration.findFirst({
      where: { webinarId, userId, registrationStatus: 'REGISTERED' },
    });
    if (!registration) throw new NotFoundException('Registration not found.');

    await this.db.webinarRegistration.update({
      where: { id: registration.id },
      data: { registrationStatus: 'CANCELLED' },
    });

    this.logger.log(
      `User ${userId} cancelled registration for webinar ${webinarId}`,
    );
    return { status: 'success', message: 'Registration cancelled.' };
  }

  async getRegistrations(
    tenantId: string,
    role: string,
    webinarId: string,
    filters?: {
      search?: string;
      status?: string;
      page?: number;
      limit?: number;
    },
  ) {
    this.assertAdminOrInstructor(role);
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = { webinarId };
    if (filters?.status) where.registrationStatus = filters.status;

    try {
      const [items, total] = await Promise.all([
        this.db.webinarRegistration.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
          orderBy: { registeredAt: 'desc' },
          skip,
          take: limit,
        }),
        this.db.webinarRegistration.count({ where }),
      ]);
      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (err: any) {
      this.logger.warn(`getRegistrations error: ${err.message}`);
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
  }

  async getMyWebinars(tenantId: string, userId: string) {
    const tenant = tenantId || 'default';
    try {
      const registrations = await this.db.webinarRegistration.findMany({
        where: { userId, registrationStatus: 'REGISTERED' },
        include: {
          webinar: {
            include: {
              host: { select: { id: true, firstName: true, lastName: true } },
            },
          },
        },
        orderBy: { registeredAt: 'desc' },
      });
      return registrations
        .filter((r: any) => r.webinar && r.webinar.tenantId === tenant)
        .map((r: any) => ({
          ...r.webinar,
          registrationId: r.id,
          referenceId: r.referenceId,
          attendanceStatus: r.attendanceStatus,
        }));
    } catch (err: any) {
      this.logger.warn(`getMyWebinars error: ${err.message}`);
      return [];
    }
  }

  // ── BROWSE (for students) ─────────────────────────────────────────────
  async browseWebinars(
    tenantId: string,
    filters?: { page?: number; limit?: number; search?: string },
  ) {
    const tenant = tenantId || 'default';
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {
      tenantId: tenant,
      status: { in: ['REGISTRATION_OPEN', 'SCHEDULED', 'STARTING', 'LIVE'] },
    };
    if (filters?.search) {
      where.title = { contains: filters.search };
    }

    try {
      const [items, total] = await Promise.all([
        this.db.webinar.findMany({
          where,
          include: {
            host: { select: { id: true, firstName: true, lastName: true } },
            _count: { select: { registrations: true } },
          },
          orderBy: { scheduledDate: 'asc' },
          skip,
          take: limit,
        }),
        this.db.webinar.count({ where }),
      ]);
      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (err: any) {
      this.logger.warn(`browseWebinars error: ${err.message}`);
      return { items: [], total: 0, page, limit, totalPages: 0 };
    }
  }

  // ── PRESENTER MANAGEMENT ───────────────────────────────────────────────
  async addPresenter(
    tenantId: string,
    userId: string,
    role: string,
    webinarId: string,
    presenterUserId: string,
    presenterRole?: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id: webinarId, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');

    try {
      const presenter = await this.db.webinarPresenter.create({
        data: {
          webinarId,
          userId: presenterUserId,
          role: presenterRole || 'PRESENTER',
        },
      });
      return presenter;
    } catch (err: any) {
      if (err.code === 'P2002')
        throw new ConflictException('User is already a presenter.');
      throw new BadRequestException(`Failed to add presenter: ${err.message}`);
    }
  }

  async removePresenter(
    tenantId: string,
    userId: string,
    role: string,
    webinarId: string,
    presenterUserId: string,
  ) {
    this.assertAdminOrInstructor(role);
    try {
      await this.db.webinarPresenter.deleteMany({
        where: { webinarId, userId: presenterUserId },
      });
      return { status: 'success', message: 'Presenter removed.' };
    } catch (err: any) {
      throw new BadRequestException(
        `Failed to remove presenter: ${err.message}`,
      );
    }
  }

  // ── ATTENDANCE ─────────────────────────────────────────────────────────
  async recordJoin(tenantId: string, userId: string, webinarId: string) {
    const registration = await this.db.webinarRegistration.findFirst({
      where: { webinarId, userId, registrationStatus: 'REGISTERED' },
    });
    if (!registration)
      throw new NotFoundException(
        'Registration not found. Please register first.',
      );

    await this.db.webinarRegistration.update({
      where: { id: registration.id },
      data: {
        joinedAt: new Date(),
        attendanceStatus: 'ATTENDED',
      },
    });

    this.logger.log(`User ${userId} joined webinar ${webinarId}`);
    return { status: 'success', message: 'Join recorded.' };
  }

  async recordLeave(tenantId: string, userId: string, webinarId: string) {
    const registration = await this.db.webinarRegistration.findFirst({
      where: { webinarId, userId },
    });
    if (!registration) throw new NotFoundException('Registration not found.');

    const leftAt = new Date();
    const joinedAt = registration.joinedAt
      ? new Date(registration.joinedAt)
      : leftAt;
    const durationSeconds = Math.floor(
      (leftAt.getTime() - joinedAt.getTime()) / 1000,
    );

    await this.db.webinarRegistration.update({
      where: { id: registration.id },
      data: { leftAt, durationSeconds: Math.max(durationSeconds, 0) },
    });

    this.logger.log(`User ${userId} left webinar ${webinarId}`);
    return { status: 'success', message: 'Leave recorded.' };
  }

  // ── RECORDING ──────────────────────────────────────────────────────────
  async setRecordingUrl(
    tenantId: string,
    userId: string,
    role: string,
    id: string,
    recordingUrl: string,
  ) {
    this.assertAdminOrInstructor(role);
    const tenant = tenantId || 'default';
    const webinar = await this.db.webinar.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!webinar) throw new NotFoundException('Webinar not found.');

    await this.db.webinar.update({
      where: { id },
      data: { recordingUrl, recordingAvailable: true },
    });

    this.eventBus.publish(
      new WebinarRecordingAvailableEvent(
        id,
        tenant,
        webinar.title,
        recordingUrl,
      ),
    );

    this.logger.log(`Recording set for webinar ${id}`);
    return {
      status: 'success',
      message: 'Recording URL saved. Attendees will be notified.',
    };
  }
}
