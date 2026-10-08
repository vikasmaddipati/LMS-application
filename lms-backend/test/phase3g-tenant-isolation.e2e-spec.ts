import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request = supertest;
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { S3StorageService } from '../src/media/storage.service';
import { DrmService } from '../src/media/drm.service';

describe('Phase 3G — Multi-Tenant Cryptographic & Resource Isolation Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let s3StorageService: S3StorageService;
  let drmService: DrmService;

  let tenantAId: string;
  let tenantASlug: string;
  let tenantBId: string;
  let tenantBSlug: string;

  let studentAToken: string;
  let studentAId: string;
  let studentBToken: string;
  let studentBId: string;

  let courseAId: string;
  let lessonAId: string;
  let courseBId: string;
  let lessonBId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    s3StorageService = app.get(S3StorageService);
    drmService = app.get(DrmService);

    // 1. Create Tenant A
    tenantASlug = `tenant-alpha-${Date.now()}`;
    const tA = await (prisma as any).tenant.create({
      data: {
        name: 'Alpha University',
        slug: tenantASlug,
      },
    });
    tenantAId = tA.id;

    // 2. Create Tenant B
    tenantBSlug = `tenant-beta-${Date.now()}`;
    const tB = await (prisma as any).tenant.create({
      data: {
        name: 'Beta Institute',
        slug: tenantBSlug,
      },
    });
    tenantBId = tB.id;

    // 3. Register Student A under Tenant A
    const resA = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `student-alpha-${Date.now()}@alpha.edu`,
        password: 'Password123!',
        firstName: 'Alice',
        lastName: 'Alpha',
        role: 'STUDENT',
        tenantId: tenantAId,
      });

    studentAId = resA.body.data?.userId || resA.body.data?.user?.id || resA.body.userId;
    studentAToken = resA.body.data?.accessToken || resA.body.accessToken;

    // 4. Register Student B under Tenant B
    const resB = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantBSlug)
      .send({
        email: `student-beta-${Date.now()}@beta.edu`,
        password: 'Password123!',
        firstName: 'Bob',
        lastName: 'Beta',
        role: 'STUDENT',
        tenantId: tenantBId,
      });

    studentBId = resB.body.data?.userId || resB.body.data?.user?.id || resB.body.userId;
    studentBToken = resB.body.data?.accessToken || resB.body.accessToken;

    // 5. Create Course & Lesson in Tenant A
    const cA = await prisma.course.create({
      data: {
        tenant: { connect: { id: tenantAId } },
        instructor: { connect: { id: studentAId } },
        title: 'Alpha Proprietary Robotics',
        slug: `alpha-robotics-${Date.now()}`,
        price: 999,
        status: 'PUBLISHED',
      },
    });
    courseAId = cA.id;

    const sA = await prisma.section.create({
      data: { courseId: courseAId, title: 'Section A1', orderIndex: 1 },
    });

    const lA = await prisma.lesson.create({
      data: {
        sectionId: sA.id,
        title: 'Alpha Secret Lesson',
        videoUrl: `tenants/${tenantAId}/hls/lesson-a/master.m3u8`,
        orderIndex: 1,
      },
    });
    lessonAId = lA.id;
    await drmService.generateKeyForLesson(lessonAId);

    // 6. Create Course & Lesson in Tenant B
    const cB = await prisma.course.create({
      data: {
        tenant: { connect: { id: tenantBId } },
        instructor: { connect: { id: studentBId } },
        title: 'Beta Proprietary Quantum',
        slug: `beta-quantum-${Date.now()}`,
        price: 999,
        status: 'PUBLISHED',
      },
    });
    courseBId = cB.id;

    const sB = await prisma.section.create({
      data: { courseId: courseBId, title: 'Section B1', orderIndex: 1 },
    });

    const lB = await prisma.lesson.create({
      data: {
        sectionId: sB.id,
        title: 'Beta Secret Lesson',
        videoUrl: `tenants/${tenantBId}/hls/lesson-b/master.m3u8`,
        orderIndex: 1,
      },
    });
    lessonBId = lB.id;
    await drmService.generateKeyForLesson(lessonBId);
  });

  afterAll(async () => {
    try {
      await prisma.lesson.deleteMany({ where: { id: { in: [lessonAId, lessonBId] } } });
      await prisma.section.deleteMany({ where: { courseId: { in: [courseAId, courseBId] } } });
      await prisma.course.deleteMany({ where: { id: { in: [courseAId, courseBId] } } });
    } catch {}
    await app.close();
  });

  // ---------------------------------------------------------------------------
  // 1. TENANT AUTH & LOGIN ISOLATION
  // ---------------------------------------------------------------------------
  describe('1. Cross-Tenant Authentication Isolation', () => {
    it('should reject Student A login when targeting Tenant B slug', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .set('x-tenant-slug', tenantBSlug)
        .send({
          email: `student-alpha-${Date.now()}@alpha.edu`,
          password: 'Password123!',
        });

      expect([401, 404]).toContain(res.status);
    });

    it('should successfully authenticate Student A under their rightful Tenant A', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .set('x-tenant-slug', tenantASlug)
        .send({
          email: (await prisma.user.findUnique({ where: { id: studentAId } }))?.email,
          password: 'Password123!',
        });

      expect(res.status).toBe(200);
      expect(res.body.accessToken || res.body.data?.accessToken).toBeDefined();
    });
  });

  // ---------------------------------------------------------------------------
  // 2. PROTECTED HLS MEDIA & DRM KEY ACCESS ISOLATION
  // ---------------------------------------------------------------------------
  describe('2. Media & DRM Key Cross-Tenant Isolation', () => {
    it('should block Student A from fetching playback stream for Lesson B', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/hls/${lessonBId}`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-id', tenantAId);

      expect(res.status).toBe(401);
    });

    it('should block Student A from obtaining DRM AES-128 key for Lesson B', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/drm/${lessonBId}`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-id', tenantAId);

      expect([401, 403, 404]).toContain(res.status);
    });

    it('should block Student B from obtaining DRM AES-128 key for Lesson A', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/drm/${lessonAId}`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-id', tenantBId);

      expect([401, 403, 404]).toContain(res.status);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. S3 STORAGE PATH & PRESIGNED DOWNLOAD ISOLATION
  // ---------------------------------------------------------------------------
  describe('3. Cloud Storage Cross-Tenant Access Denial', () => {
    it('should prevent Tenant A from generating download pre-signed URL for Tenant B object', async () => {
      const tenantBKey = `tenants/${tenantBId}/videos/exam-leak.mp4`;

      await expect(
        s3StorageService.generatePresignedDownloadUrl(tenantAId, tenantBKey),
      ).rejects.toThrow(/Access denied/);
    });

    it('should generate segregated object keys across tenants', () => {
      const keyA = s3StorageService.generateTenantKey(tenantAId, 'documents', 'syllabus.pdf');
      const keyB = s3StorageService.generateTenantKey(tenantBId, 'documents', 'syllabus.pdf');

      expect(keyA.startsWith(`tenants/${tenantAId}/documents/`)).toBe(true);
      expect(keyB.startsWith(`tenants/${tenantBId}/documents/`)).toBe(true);
      expect(keyA).not.toEqual(keyB);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AUDIT & ANALYTICS ROLE RBAC & TENANT ISOLATION
  // ---------------------------------------------------------------------------
  describe('4. Audit Logs & System Health RBAC Isolation', () => {
    it('should deny Student A from accessing platform audit logs', async () => {
      const res = await request(app.getHttpServer())
        .get('/audit/platform')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-id', tenantAId);

      expect(res.status).toBe(403);
    });

    it('should deny Student B from accessing security audit logs', async () => {
      const res = await request(app.getHttpServer())
        .get('/audit/security')
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-id', tenantBId);

      expect(res.status).toBe(403);
    });
  });
});
