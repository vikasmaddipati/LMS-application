import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('E2E Verification Suite (Phases 1-5)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let jwtService: JwtService;

  let tenantAId: string;
  let tenantBId: string;
  let studentTokenTenantA: string;
  let adminTokenTenantA: string;
  let lessonId: string;
  let examAttemptId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
    jwtService = app.get<JwtService>(JwtService);

    // --- AUTOMATED DATA SEEDING ---
    // 1. Create Tenant A & Tenant B
    const tenantA = await (prisma as any).tenant.create({
      data: {
        name: 'Tenant A',
        slug: 'tenant1',
        customDomain: 'tenant1.lms.com',
      },
    });
    tenantAId = tenantA.id;

    const tenantB = await (prisma as any).tenant.create({
      data: {
        name: 'Tenant B',
        slug: 'tenant2',
        customDomain: 'tenant2.lms.com',
      },
    });
    tenantBId = tenantB.id;

    // 2. Create Users for Tenant A
    const adminA = await (prisma as any).user.create({
      data: {
        tenantId: tenantAId,
        email: 'admin@tenanta.com',
        passwordHash: 'hash',
        role: 'ADMIN',
      },
    });
    const studentA = await (prisma as any).user.create({
      data: {
        tenantId: tenantAId,
        email: 'student@tenanta.com',
        passwordHash: 'hash',
        role: 'STUDENT',
      },
    });

    // 3. Generate Signed JWT Tokens
    adminTokenTenantA = jwtService.sign({
      sub: adminA.id,
      role: adminA.role,
      tenantId: tenantAId,
    });
    studentTokenTenantA = jwtService.sign({
      sub: studentA.id,
      role: studentA.role,
      tenantId: tenantAId,
    });

    // 4. Seed Course & Lesson for DRM Test
    const course = await (prisma as any).course.create({
      data: {
        tenantId: tenantAId,
        instructorId: adminA.id,
        title: 'Test Course',
        slug: 'test-course',
        price: 99.99,
      },
    });
    const section = await (prisma as any).section.create({
      data: { courseId: course.id, title: 'Section 1', orderIndex: 1 },
    });
    const lesson = await (prisma as any).lesson.create({
      data: {
        sectionId: section.id,
        title: 'Lesson 1',
        orderIndex: 1,
        drmKeyId: 'drm-key-123',
      },
    });
    lessonId = lesson.id;

    // 5. Seed Exam & Attempt for Redis Test
    const exam = await (prisma as any).exam.create({
      data: {
        tenantId: tenantAId,
        title: 'JEE Mock Exam',
        durationMinutes: 180,
        totalMarks: 300,
        passingMarks: 100,
      },
    });
    const attempt = await (prisma as any).examAttempt.create({
      data: { tenantId: tenantAId, examId: exam.id, userId: studentA.id },
    });
    examAttemptId = attempt.id;
  });

  afterAll(async () => {
    // Cleanup seeded test data
    await (prisma as any).tenant.deleteMany({
      where: { id: { in: [tenantAId, tenantBId] } },
    });
    await prisma.$disconnect();
    await app.close();
  });

  describe('Phase 1: Multi-Tenant Isolation & Auth', () => {
    it('should prevent Tenant A Admin from reading Tenant B Users', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminTokenTenantA}`)
        .set('X-Tenant-Id', tenantAId);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBeTruthy();
      const leakedUsers = res.body.filter((u: any) => u.tenantId === tenantBId);
      expect(leakedUsers.length).toBe(0);
    });
  });

  describe('Phase 2: Video DRM & Access Control', () => {
    it('should reject DRM key request for non-enrolled students', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/api/v1/media/drm/${lessonId}`)
        .set('Authorization', `Bearer ${studentTokenTenantA}`)
        .set('X-Tenant-Id', tenantAId);

      expect(res.status).toBe(403);
    });
  });

  describe('Phase 3: Redis High-Concurrency Sync & Proctor Lockout', () => {
    it('should save exam state to Redis Hash and recover instantly', async () => {
      const syncPayload = {
        currentQuestionId: 'q-101',
        answers: { 'q-101': 'opt-b' },
        remainingSeconds: 3540,
      };

      const syncRes = await supertest(app.getHttpServer())
        .post(`/api/v1/exams/attempts/${examAttemptId}/sync`)
        .set('Authorization', `Bearer ${studentTokenTenantA}`)
        .set('X-Tenant-Id', tenantAId)
        .send(syncPayload);

      expect(syncRes.status).toBe(200);

      const restoreRes = await supertest(app.getHttpServer())
        .get(`/api/v1/exams/attempts/${examAttemptId}/state`)
        .set('Authorization', `Bearer ${studentTokenTenantA}`)
        .set('X-Tenant-Id', tenantAId);

      expect(restoreRes.status).toBe(200);
      expect(restoreRes.body.currentQuestionId).toBe('q-101');
    });
  });

  describe('Phase 5: Custom Domain Resolution', () => {
    it('should resolve tenant context directly from Host header', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/api/v1/website/landing-page/home')
        .set('Host', 'tenant1.lms.com');

      expect(res.status).toBe(200);
    });
  });
});
