import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 2E — Certificates Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantSlug: string;
  let tenantId: string;

  let instructorId: string;
  let instructorToken: string;

  let studentId: string;
  let studentToken: string;

  let courseId: string;
  let issuedCertNo: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 1. Create dedicated tenant
    tenantSlug = `cert-test-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Certification Board Academy',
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
        email: `instructor-${Date.now()}@cert.local`,
        password: 'Password123!',
        firstName: 'Dean',
        lastName: 'Certifier',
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
        email: `student-${Date.now()}@cert.local`,
        password: 'Password123!',
        firstName: 'Graduating',
        lastName: 'Senior',
        role: 'STUDENT',
        tenantId,
      });
    studentId = stuRes.body.data?.userId || stuRes.body.data?.user?.id || stuRes.body.userId;
    studentToken = stuRes.body.data?.accessToken || stuRes.body.accessToken;

    // 4. Create Published Course
    const course = await (prisma as any).course.create({
      data: {
        tenantId,
        instructorId,
        title: 'Full-Stack Software Architecture Certification',
        slug: `software-arch-${Date.now()}`,
        price: 199.0,
        status: 'PUBLISHED',
      },
    });
    courseId = course.id;

    // 5. Create initial Enrollment with 50% progress (not yet completed)
    await (prisma as any).enrollment.create({
      data: {
        userId: studentId,
        courseId,
        progressPct: 50.0,
      },
    });
  });

  afterAll(async () => {
    try {
      await (prisma as any).issuedCertificate.deleteMany({
        where: { tenantId },
      });
      await (prisma as any).enrollment.deleteMany({
        where: { userId: studentId },
      });
      await (prisma as any).course.deleteMany({
        where: { id: courseId },
      });
      await (prisma as any).user.deleteMany({
        where: { id: { in: [instructorId, studentId] } },
      });
      await (prisma as any).tenant.delete({
        where: { id: tenantId },
      });
    } catch (_) {}
    await app.close();
  });

  describe('1. Course Completion Validation', () => {
    it('should reject certificate issuance if course completion is below 100%', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/certificate/generate/${courseId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('100% completion is required');
    });

    it('should issue certificate once student achieves 100% completion', async () => {
      // Update enrollment to 100%
      await (prisma as any).enrollment.update({
        where: { userId_courseId: { userId: studentId, courseId } },
        data: { progressPct: 100.0 },
      });

      const res = await supertest(app.getHttpServer())
        .post(`/certificate/generate/${courseId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.certificateNo).toBeDefined();
      expect(res.body.certificateNo).toContain('CERT-');
      expect(res.body.studentName).toContain('Graduating');
      issuedCertNo = res.body.certificateNo;
    });

    it('should return existing certificate if already issued (idempotency)', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/certificate/generate/${courseId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(201);
      expect(res.body.certificateNo).toBe(issuedCertNo);
    });
  });

  describe('2. Certificate Listing & Public Verification', () => {
    it('should retrieve student certificates via /certificate/my-certificates', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/certificate/my-certificates')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      expect(res.body[0].certificateNo).toBe(issuedCertNo);
    });

    it('should publicly verify certificate validity without auth', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/certificate/verify/${issuedCertNo}`);

      expect(res.status).toBe(200);
      expect(res.body.isValid).toBe(true);
      expect(res.body.status).toBe('ACTIVE');
      expect(res.body.certificateNo).toBe(issuedCertNo);
      expect(res.body.courseName).toContain('Full-Stack');
    });

    it('should return 404 for non-existent certificate number', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/certificate/verify/CERT-INVALID-99999');

      expect(res.status).toBe(404);
    });
  });

  describe('3. PDF Generation & Download', () => {
    it('should stream generated PDF certificate via download endpoint', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/certificate/download/${issuedCertNo}`);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe('application/pdf');
      expect(res.headers['content-disposition']).toContain(`attachment; filename="certificate-${issuedCertNo}.pdf"`);
      expect(Buffer.isBuffer(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(500); // Valid PDF header & binary content
    });
  });

  describe('4. Certificate Revocation Lifecycle', () => {
    it('should allow instructor/admin to revoke an issued certificate', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/certificate/revoke/${issuedCertNo}`)
        .set('Authorization', `Bearer ${instructorToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ reason: 'Honor code violation investigation' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.isRevoked).toBe(true);
    });

    it('should show isValid = false and status = REVOKED on public verification after revocation', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/certificate/verify/${issuedCertNo}`);

      expect(res.status).toBe(200);
      expect(res.body.isValid).toBe(false);
      expect(res.body.status).toBe('REVOKED');
      expect(res.body.revocationReason).toContain('Honor code violation');
    });
  });
});
