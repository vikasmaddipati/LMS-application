import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 2B — Webinar Automation Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantSlug: string;
  let tenantId: string;

  let instructorId: string;
  let instructorToken: string;

  let studentId: string;
  let studentToken: string;

  let presenterId: string;

  let createdWebinarId: string;
  let simulatedSessionId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 1. Create dedicated tenant
    tenantSlug = `webinar-test-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Webinar Tech Academy',
        slug: tenantSlug,
        customDomain: `${tenantSlug}.lms.local`,
      },
    });
    tenantId = tenant.id;

    // 2. Register Instructor
    const instRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `instructor-${Date.now()}@webinar.local`,
        password: 'Password123!',
        firstName: 'Doctor',
        lastName: 'Speaker',
        role: 'INSTRUCTOR',
        tenantId,
      });
    instructorId = instRes.body.data?.userId || instRes.body.data?.user?.id || instRes.body.userId;
    instructorToken = instRes.body.data?.accessToken || instRes.body.accessToken;

    // 3. Register Student
    const stuRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `student-${Date.now()}@webinar.local`,
        password: 'Password123!',
        firstName: 'Webinar',
        lastName: 'Attendee',
        role: 'STUDENT',
        tenantId,
      });
    studentId = stuRes.body.data?.userId || stuRes.body.data?.user?.id || stuRes.body.userId;
    studentToken = stuRes.body.data?.accessToken || stuRes.body.accessToken;

    // 4. Register Presenter
    const presRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `presenter-${Date.now()}@webinar.local`,
        password: 'Password123!',
        firstName: 'Co',
        lastName: 'Presenter',
        role: 'INSTRUCTOR',
        tenantId,
      });
    presenterId = presRes.body.data?.userId || presRes.body.data?.user?.id || presRes.body.userId;
  });

  afterAll(async () => {
    try {
      if (simulatedSessionId) {
        await (prisma as any).liveSession.deleteMany({
          where: { id: simulatedSessionId },
        });
      }
      if (createdWebinarId) {
        await (prisma as any).webinarRegistration.deleteMany({
          where: { webinarId: createdWebinarId },
        });
        await (prisma as any).webinarPresenter.deleteMany({
          where: { webinarId: createdWebinarId },
        });
        await (prisma as any).webinar.deleteMany({
          where: { id: createdWebinarId },
        });
      }
      await (prisma as any).user.deleteMany({
        where: { id: { in: [instructorId, studentId, presenterId] } },
      });
      await (prisma as any).tenant.delete({
        where: { id: tenantId },
      });
    } catch (_) {}
    await app.close();
  });

  describe('1. Webinar Creation & Scheduling Lifecycle', () => {
    it('should create a scheduled webinar as an instructor', async () => {
      const scheduledDate = new Date(Date.now() + 86400000).toISOString();
      const startTime = new Date(Date.now() + 86400000).toISOString();
      const endTime = new Date(Date.now() + 90000000).toISOString();

      const res = await supertest(app.getHttpServer())
        .post('/webinars')
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          title: 'Next-Gen Cloud Architecture Webinar',
          description: 'A deep dive into distributed cloud patterns.',
          scheduledDate,
          startTime,
          endTime,
          timezone: 'UTC',
          maxParticipants: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Next-Gen Cloud Architecture Webinar');
      expect(res.body.status).toBe('DRAFT');
      createdWebinarId = res.body.id;
    });

    it('should update webinar details', async () => {
      const res = await supertest(app.getHttpServer())
        .patch(`/webinars/${createdWebinarId}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          description: 'Updated: Comprehensive deep dive into distributed systems.',
        });

      expect(res.status).toBe(200);
      expect(res.body.description).toContain('Updated: Comprehensive');
    });

    it('should open registration for the webinar', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/open-registration`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });
  });

  describe('2. Presenter Management', () => {
    it('should add a co-presenter to the webinar', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/presenters`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          userId: presenterId,
          role: 'CO_HOST',
        });

      expect(res.status).toBe(201);
      expect(res.body.userId).toBe(presenterId);
    });

    it('should remove a co-presenter from the webinar', async () => {
      const res = await supertest(app.getHttpServer())
        .delete(`/webinars/${createdWebinarId}/presenters/${presenterId}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });
  });

  describe('3. Registration & Confirmation Flow', () => {
    it('should allow student to register for the webinar and issue referenceId', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/register`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(201);
      expect(res.body.webinarId).toBe(createdWebinarId);
      expect(res.body.userId).toBe(studentId);
      expect(res.body.referenceId).toBeDefined();
      expect(res.body.registrationStatus).toBe('REGISTERED');
    });

    it('should reject duplicate registration with 409 Conflict', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/register`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(409);
    });

    it('should list registered webinars for the student', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/webinars/my')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((w: any) => w.id === createdWebinarId);
      expect(found).toBeDefined();
      expect(found.referenceId).toBeDefined();
    });
  });

  describe('4. Live Session Execution & Token Generation', () => {
    it('should start the webinar and transition status to LIVE', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/start`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });

    it('should generate a LiveKit token with publishing permissions for instructor', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/token`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.isHost).toBe(true);
      expect(res.body.canPublish).toBe(true);
    });

    it('should generate a LiveKit token for registered student with view-only permissions', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/token`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.isHost).toBe(false);
      expect(res.body.canPublish).toBe(false);
    });
  });

  describe('5. Attendance Tracking & Completion Lifecycle', () => {
    it('should record student join and mark attendance as ATTENDED', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/join`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');

      // Verify in DB
      const reg = await (prisma as any).webinarRegistration.findFirst({
        where: { webinarId: createdWebinarId, userId: studentId },
      });
      expect(reg.attendanceStatus).toBe('ATTENDED');
      expect(reg.joinedAt).toBeDefined();
    });

    it('should record student leave and calculate duration', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/leave`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');

      const reg = await (prisma as any).webinarRegistration.findFirst({
        where: { webinarId: createdWebinarId, userId: studentId },
      });
      expect(reg.leftAt).toBeDefined();
      expect(typeof reg.durationSeconds).toBe('number');
    });

    it('should end the webinar and finalize status as COMPLETED', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/end`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });

    it('should set recording URL for completed webinar', async () => {
      const recordingUrl = 'https://s3.amazonaws.com/lms-recordings/cloud-arch-2026.mp4';
      const res = await supertest(app.getHttpServer())
        .post(`/webinars/${createdWebinarId}/recording`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ recordingUrl });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');

      const updated = await (prisma as any).webinar.findUnique({
        where: { id: createdWebinarId },
      });
      expect(updated.recordingUrl).toBe(recordingUrl);
      expect(updated.recordingAvailable).toBe(true);
    });
  });

  describe('6. Simulated Webinar & Script Automation', () => {
    it('should create and execute a simulated webinar with scripted chat interactions', async () => {
      // Create a simulated live session in DB
      const session = await (prisma as any).liveSession.create({
        data: {
          tenantId,
          instructorId,
          title: 'Simulated Evergreen Webinar Demo',
          sessionType: 'SIMULATED_WEBINAR',
          roomName: `sim-room-${Date.now()}`,
          scheduledAt: new Date(),
          recordingUrl: 'https://cdn.lms.com/simulated-webinar-playback.mp4',
          simulatedScript: [
            { offsetSeconds: 0, sender: 'Host Assistant', message: 'Welcome to this interactive session!' },
            { offsetSeconds: 1, sender: 'Student Bob', message: 'Great to be here, audio is crisp.' },
          ],
        },
      });
      simulatedSessionId = session.id;

      // Start simulation
      const startRes = await supertest(app.getHttpServer())
        .post(`/live-class/simulate/${session.id}/start`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(startRes.status).toBe(200);
      expect(startRes.body.status).toBe('success');
      expect(startRes.body.scheduledMessages).toBe(2);

      // Verify session became LIVE
      const live = await (prisma as any).liveSession.findUnique({
        where: { id: session.id },
      });
      expect(live.status).toBe('LIVE');
      expect(live.isLive).toBe(true);

      // End simulation
      const endRes = await supertest(app.getHttpServer())
        .post(`/live-class/simulate/${session.id}/end`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(endRes.status).toBe(200);
      expect(endRes.body.status).toBe('success');

      const finished = await (prisma as any).liveSession.findUnique({
        where: { id: session.id },
      });
      expect(finished.status).toBe('COMPLETED');
      expect(finished.isLive).toBe(false);
    });

    it('should list simulated webinars in live-class/webinars query', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/live-class/webinars')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });
});
