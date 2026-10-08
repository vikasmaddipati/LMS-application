import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import supertest from 'supertest';
import * as crypto from 'crypto';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 1 — Core Reliability Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtService: JwtService;

  let tenantAId: string;
  let tenantBId: string;
  let tenantASlug: string;
  let tenantBSlug: string;

  let studentAId: string;
  let studentAToken: string;
  let instructorAId: string;
  let instructorAToken: string;
  let studentBId: string;
  let studentBToken: string;

  let courseAId: string;
  let lesson1Id: string;
  let lesson2Id: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
    jwtService = app.get<JwtService>(JwtService);

    // Seed distinct test tenants
    tenantASlug = `univ-a-${Date.now()}`;
    tenantBSlug = `univ-b-${Date.now()}`;

    const tenantA = await (prisma as any).tenant.create({
      data: {
        name: 'University Alpha',
        slug: tenantASlug,
        customDomain: `${tenantASlug}.edu.local`,
      },
    });
    tenantAId = tenantA.id;

    const tenantB = await (prisma as any).tenant.create({
      data: {
        name: 'University Beta',
        slug: tenantBSlug,
        customDomain: `${tenantBSlug}.edu.local`,
      },
    });
    tenantBId = tenantB.id;

    // Seed Users in Tenant A
    const regStudentA = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `student.a@${tenantASlug}.edu`,
        password: 'Password123!',
        firstName: 'Alice',
        lastName: 'Alpha',
        role: 'STUDENT',
        tenantId: tenantAId,
      });
    studentAId = regStudentA.body.data?.userId || regStudentA.body.data?.user?.id || regStudentA.body.userId;
    studentAToken = regStudentA.body.data?.accessToken || regStudentA.body.accessToken;

    const regInstructorA = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `instructor.a@${tenantASlug}.edu`,
        password: 'Password123!',
        firstName: 'Professor',
        lastName: 'Oak',
        role: 'INSTRUCTOR',
        tenantId: tenantAId,
      });
    instructorAId = regInstructorA.body.data?.userId || regInstructorA.body.data?.user?.id || regInstructorA.body.userId;
    instructorAToken = regInstructorA.body.data?.accessToken || regInstructorA.body.accessToken;

    // Seed User in Tenant B
    const regStudentB = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantBSlug)
      .send({
        email: `student.b@${tenantBSlug}.edu`,
        password: 'Password123!',
        firstName: 'Bob',
        lastName: 'Beta',
        role: 'STUDENT',
        tenantId: tenantBId,
      });
    studentBId = regStudentB.body.data?.userId || regStudentB.body.data?.user?.id || regStudentB.body.userId;
    studentBToken = regStudentB.body.data?.accessToken || regStudentB.body.accessToken;

    // Seed Course & Lessons in Tenant A
    const course = await (prisma as any).course.create({
      data: {
        tenant: { connect: { id: tenantAId } },
        instructor: { connect: { id: instructorAId } },
        title: 'Distributed Systems 101',
        slug: `dist-sys-${Date.now()}`,
        price: 49.99,
        status: 'PUBLISHED',
      },
    });
    courseAId = course.id;

    const section = await (prisma as any).section.create({
      data: {
        courseId: course.id,
        title: 'Module 1: Consensus',
        orderIndex: 1,
      },
    });

    const l1 = await (prisma as any).lesson.create({
      data: {
        sectionId: section.id,
        title: 'Lesson 1: Paxos',
        durationSeconds: 600,
        orderIndex: 1,
      },
    });
    lesson1Id = l1.id;

    const l2 = await (prisma as any).lesson.create({
      data: {
        sectionId: section.id,
        title: 'Lesson 2: Raft',
        durationSeconds: 800,
        orderIndex: 2,
      },
    });
    lesson2Id = l2.id;
  });

  afterAll(async () => {
    try {
      await (prisma as any).liveSession?.deleteMany({ where: { tenantId: { in: [tenantAId, tenantBId] } } });
      await (prisma as any).videoInteractionEvent?.deleteMany({ where: { tenantId: { in: [tenantAId, tenantBId] } } });
      await (prisma as any).enrollment?.deleteMany({ where: { courseId: courseAId } });
      await (prisma as any).payment?.deleteMany({ where: { tenantId: { in: [tenantAId, tenantBId] } } });
      await (prisma as any).orderItem?.deleteMany({ where: { order: { tenantId: { in: [tenantAId, tenantBId] } } } });
      await (prisma as any).order?.deleteMany({ where: { tenantId: { in: [tenantAId, tenantBId] } } });
      await (prisma as any).lesson?.deleteMany({ where: { id: { in: [lesson1Id, lesson2Id] } } });
      await (prisma as any).section?.deleteMany({ where: { courseId: courseAId } });
      await (prisma as any).course?.deleteMany({ where: { id: courseAId } });
      await (prisma as any).userSession?.deleteMany({ where: { userId: { in: [studentAId, instructorAId, studentBId] } } });
      await (prisma as any).user?.deleteMany({ where: { id: { in: [studentAId, instructorAId, studentBId] } } });
      await (prisma as any).tenant?.deleteMany({ where: { id: { in: [tenantAId, tenantBId] } } });
    } catch (_) {}
    try {
      await app?.close();
    } catch (_) {}
  });

  // =========================================================================
  // 1. TENANT ISOLATION & AUTHENTICATION TESTS
  // =========================================================================
  describe('1. Tenant Isolation & Auth Session Hardening', () => {
    it('should reject login if a user from Tenant A tries to log in on Tenant B portal', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/auth/login')
        .set('x-tenant-slug', tenantBSlug)
        .send({
          email: `student.a@${tenantASlug}.edu`,
          password: 'Password123!',
        });

      expect(res.status).toBe(401);
    });

    it('should successfully authenticate user within their correct tenant', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/auth/login')
        .set('x-tenant-slug', tenantASlug)
        .send({
          email: `student.a@${tenantASlug}.edu`,
          password: 'Password123!',
        });

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data.accessToken).toBeDefined();
      expect(data.tenantId).toBe(tenantAId);
      expect(data.role).toBe('STUDENT');
    });

    it('should reject refresh token if invalid or already revoked', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-non-existent-refresh-token' });

      expect(res.status).toBe(401);
    });
  });

  // =========================================================================
  // 2. COURSE & PROGRESS DETERMINISTIC TRACKING
  // =========================================================================
  describe('2. Course & Enrollment Flow', () => {
    it('should reject progress update if student is not enrolled', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/courses/lessons/${lesson1Id}/progress`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          timestampSec: 300,
          eventType: 'HEARTBEAT',
        });

      expect(res.status).toBe(403);
    });

    it('should enroll student and calculate 50% progress after completing 1 of 2 lessons', async () => {
      // Direct enrollment for verification
      await (prisma as any).enrollment.create({
        data: {
          userId: studentAId,
          courseId: courseAId,
          progressPct: 0.0,
        },
      });

      // Complete lesson 1 (85% watched)
      const res1 = await supertest(app.getHttpServer())
        .post(`/courses/lessons/${lesson1Id}/progress`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          timestampSec: 550, // > 85% of 600s
          eventType: 'COMPLETE',
        });

      expect(res1.status).toBe(201);
      expect(res1.body.progressPct).toBe(50);
      expect(res1.body.completedLessons).toBe(1);
      expect(res1.body.totalLessons).toBe(2);

      // Verify DB enrollment updated
      const enrollment = await (prisma as any).enrollment.findUnique({
        where: { userId_courseId: { userId: studentAId, courseId: courseAId } },
      });
      expect(Number(enrollment.progressPct)).toBe(50);
    });

    it('should reach 100% progress when second lesson is completed', async () => {
      const res2 = await supertest(app.getHttpServer())
        .post(`/courses/lessons/${lesson2Id}/progress`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          timestampSec: 800,
          eventType: 'COMPLETE',
        });

      expect(res2.status).toBe(201);
      expect(res2.body.progressPct).toBe(100);
      expect(res2.body.completedLessons).toBe(2);
    });
  });

  // =========================================================================
  // 3. PAYMENT VERIFICATION & ATOMIC FULFILLMENT
  // =========================================================================
  describe('3. Payment Verification & HMAC Security', () => {
    let orderId: string;
    const fakeRazorpayOrderId = `order_${Date.now()}`;
    const fakeRazorpayPaymentId = `pay_${Date.now()}`;

    beforeAll(async () => {
      // Create pending order
      const order = await (prisma as any).order.create({
        data: {
          tenantId: tenantAId,
          userId: studentAId,
          totalAmount: 49.99,
          netAmount: 49.99,
          status: 'PENDING',
          paymentDriver: 'RAZORPAY',
        },
      });
      orderId = order.id;

      await (prisma as any).orderItem.create({
        data: {
          orderId: order.id,
          courseId: courseAId,
          price: 49.99,
        },
      });
    });

    it('should reject payment verification with invalid signature', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/verify')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          orderId,
          razorpay_order_id: fakeRazorpayOrderId,
          razorpay_payment_id: fakeRazorpayPaymentId,
          razorpay_signature: 'tampered-invalid-signature',
        });

      expect(res.status).toBe(400);
    });

    it('should reject previously allowed bypass signature direct_checkout', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/verify')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          orderId,
          razorpay_order_id: fakeRazorpayOrderId,
          razorpay_payment_id: fakeRazorpayPaymentId,
          razorpay_signature: 'direct_checkout',
        });

      expect(res.status).toBe(400);
    });

    it('should fulfill order and verify payment when HMAC signature matches secret', async () => {
      const keySecret =
        process.env.RAZORPAY_KEY_SECRET &&
        process.env.RAZORPAY_KEY_SECRET !== 'your_razorpay_secret_here' &&
        process.env.RAZORPAY_KEY_SECRET !== 'your-razorpay-secret'
          ? process.env.RAZORPAY_KEY_SECRET
          : 'eOezVRqfyJyXhYahslj2LT5Y';

      const validSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${fakeRazorpayOrderId}|${fakeRazorpayPaymentId}`)
        .digest('hex');

      const res = await supertest(app.getHttpServer())
        .post('/payment/verify')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          orderId,
          razorpay_order_id: fakeRazorpayOrderId,
          razorpay_payment_id: fakeRazorpayPaymentId,
          razorpay_signature: validSignature,
        });

      expect([200, 201]).toContain(res.status);
      expect(res.body.status).toBe('success');

      // Verify order status updated to PAID
      const updatedOrder = await (prisma as any).order.findUnique({
        where: { id: orderId },
      });
      expect(updatedOrder.status).toBe('PAID');
    });
  });

  // =========================================================================
  // 4. LIVEKIT WEB CLASSROOM SESSION LIFECYCLE
  // =========================================================================
  describe('4. LiveKit Web Classroom Session Lifecycle', () => {
    let liveSessionId: string;
    let roomName: string;

    it('should allow instructor to create a scheduled live class', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/live-class/create')
        .set('Authorization', `Bearer ${instructorAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          title: 'Live Lab: Distributed Consensus',
          courseId: courseAId,
          description: 'Hands-on live demo of Raft leader election',
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.roomName).toBeDefined();
      expect(res.body.status).toBe('SCHEDULED');

      liveSessionId = res.body.id;
      roomName = res.body.roomName;
    });

    it('should allow instructor to start the live class and generate host LiveKit token', async () => {
      const startRes = await supertest(app.getHttpServer())
        .post(`/live-class/${liveSessionId}/start`)
        .set('Authorization', `Bearer ${instructorAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(startRes.status).toBe(201);
      expect(startRes.body.status).toBe('LIVE');

      // Fetch LiveKit room token
      const tokenRes = await supertest(app.getHttpServer())
        .get(`/live-class/token?room=${roomName}`)
        .set('Authorization', `Bearer ${instructorAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(tokenRes.status).toBe(200);
      expect(tokenRes.body.token).toBeDefined();
      expect(tokenRes.body.isHost).toBe(true);
    });

    it('should reject student from Tenant B trying to join Tenant A live class', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/live-class/${liveSessionId}/join`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantBSlug);

      expect(res.status).toBe(404);
    });

    it('should allow enrolled student from Tenant A to join and receive participant token', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/live-class/${liveSessionId}/join`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect([200, 201]).toContain(res.status);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.roomName).toBe(roomName);
    });
  });
});
