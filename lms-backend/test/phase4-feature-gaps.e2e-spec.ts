import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request = supertest;
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 4 — Feature Completion & Gap Elimination Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantAId: string;
  let tenantASlug: string;
  let tenantBId: string;
  let tenantBSlug: string;

  let studentAToken: string;
  let studentAId: string;
  let studentBToken: string;
  let studentBId: string;

  let adminAToken: string;
  let adminAId: string;

  let instructorAToken: string;
  let instructorAId: string;

  let superAdminToken: string;
  let superAdminId: string;

  let courseAId: string;
  let sectionAId: string;
  let lessonAId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);

    // 1. Create Tenant A
    tenantASlug = `p4-tenant-alpha-${Date.now()}`;
    const tA = await (prisma as any).tenant.create({
      data: {
        name: 'Phase 4 Alpha Corp',
        slug: tenantASlug,
      },
    });
    tenantAId = tA.id;

    // 2. Create Tenant B
    tenantBSlug = `p4-tenant-beta-${Date.now()}`;
    const tB = await (prisma as any).tenant.create({
      data: {
        name: 'Phase 4 Beta Corp',
        slug: tenantBSlug,
      },
    });
    tenantBId = tB.id;

    // 3. Register Student A under Tenant A
    const resA = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `p4-student-a-${Date.now()}@alpha.com`,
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
        email: `p4-student-b-${Date.now()}@beta.com`,
        password: 'Password123!',
        firstName: 'Bob',
        lastName: 'Beta',
        role: 'STUDENT',
        tenantId: tenantBId,
      });

    studentBId = resB.body.data?.userId || resB.body.data?.user?.id || resB.body.userId;
    studentBToken = resB.body.data?.accessToken || resB.body.accessToken;

    // 5. Register Admin under Tenant A
    const resAdmin = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `p4-admin-a-${Date.now()}@alpha.com`,
        password: 'Password123!',
        firstName: 'Arthur',
        lastName: 'Admin',
        role: 'ADMIN',
        tenantId: tenantAId,
      });

    adminAId = resAdmin.body.data?.userId || resAdmin.body.data?.user?.id || resAdmin.body.userId;
    adminAToken = resAdmin.body.data?.accessToken || resAdmin.body.accessToken;

    // 6. Register Instructor under Tenant A
    const resInst = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `p4-inst-a-${Date.now()}@alpha.com`,
        password: 'Password123!',
        firstName: 'Isaac',
        lastName: 'Instructor',
        role: 'INSTRUCTOR',
        tenantId: tenantAId,
      });

    instructorAId = resInst.body.data?.userId || resInst.body.data?.user?.id || resInst.body.userId;
    instructorAToken = resInst.body.data?.accessToken || resInst.body.accessToken;

    // 7. Register Super Admin
    const resSuper = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantASlug)
      .send({
        email: `p4-super-${Date.now()}@platform.com`,
        password: 'Password123!',
        firstName: 'Sarah',
        lastName: 'Super',
        role: 'SUPER_ADMIN',
        tenantId: tenantAId,
      });

    superAdminId = resSuper.body.data?.userId || resSuper.body.data?.user?.id || resSuper.body.userId;
    superAdminToken = resSuper.body.data?.accessToken || resSuper.body.accessToken;

    // 8. Create Course, Section, Lesson in Tenant A
    const cA = await prisma.course.create({
      data: {
        tenant: { connect: { id: tenantAId } },
        instructor: { connect: { id: instructorAId } },
        title: 'Alpha Deep Neural Networks',
        slug: `alpha-dnn-${Date.now()}`,
        price: 499,
        status: 'PUBLISHED',
      },
    });
    courseAId = cA.id;

    const sA = await prisma.section.create({
      data: { courseId: courseAId, title: 'Module 1: Foundations', orderIndex: 1 },
    });
    sectionAId = sA.id;

    const lA = await prisma.lesson.create({
      data: {
        sectionId: sectionAId,
        title: 'Backpropagation Primer',
        orderIndex: 1,
        durationSeconds: 1200,
      },
    });
    lessonAId = lA.id;

    // Enroll Student A in Course A
    await prisma.enrollment.create({
      data: {
        userId: studentAId,
        courseId: courseAId,
        progressPct: 0,
      },
    });
  });

  afterAll(async () => {
    // Cleanup created data
    try {
      await prisma.lesson.deleteMany({ where: { section: { courseId: courseAId } } });
      await prisma.section.deleteMany({ where: { courseId: courseAId } });
      await prisma.enrollment.deleteMany({ where: { courseId: courseAId } });
      await prisma.course.deleteMany({ where: { id: courseAId } });
      await prisma.userGamification.deleteMany({
        where: { userId: { in: [studentAId, studentBId, adminAId, instructorAId, superAdminId] } },
      });
      await (prisma as any).user.deleteMany({
        where: { id: { in: [studentAId, studentBId, adminAId, instructorAId, superAdminId] } },
      });
      await (prisma as any).tenant.deleteMany({
        where: { id: { in: [tenantAId, tenantBId] } },
      });
    } catch (_) {}

    await app.close();
  });

  // -------------------------------------------------------------
  // TEST SUITE 1: Gamification Gap Elimination & Persistence
  // -------------------------------------------------------------
  describe('1. Gamification Real Persistence & Progression', () => {
    it('1.1 should return real initial gamification stats (0 XP, Novice rank, level 1) with no hardcoded values', async () => {
      const res = await request(app.getHttpServer())
        .get('/gamification/profile')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data?.stats || res.body.stats || res.body;
      expect(data.xp).toBe(0);
      expect(data.level).toBe(1);
      expect(data.rankTitle).toBe('Novice');
      expect(data.coins).toBe(0);
      expect(data.streakDays).toBe(1);
    });

    it('1.2 should award real XP on lesson progress update and persist to database', async () => {
      // Student completes lesson
      const res = await request(app.getHttpServer())
        .put(`/courses/${courseAId}/progress/${lessonAId}`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({ isCompleted: true });

      expect(res.status).toBe(200);

      // Verify Gamification profile reflects real +50 XP award
      const gamRes = await request(app.getHttpServer())
        .get('/gamification/profile')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(gamRes.status).toBe(200);
      const gamData = gamRes.body.data?.stats || gamRes.body.stats || gamRes.body;
      expect(gamData.xp).toBeGreaterThanOrEqual(50);
    });

    it('1.3 should return dynamic leaderboard without hardcoded names', async () => {
      const res = await request(app.getHttpServer())
        .get('/gamification/leaderboard')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(Array.isArray(data)).toBe(true);
      // Student A who gained 50 XP must be ranked
      const studentEntry = data.find((entry: any) => entry.userId === studentAId || entry.name?.includes('Alice'));
      expect(studentEntry).toBeDefined();
      expect(studentEntry.xp).toBeGreaterThanOrEqual(50);
    });
  });

  // -------------------------------------------------------------
  // TEST SUITE 2: RBAC Protection on Admin Management & Analytics
  // -------------------------------------------------------------
  describe('2. RBAC & Security Protection on Admin Endpoints', () => {
    it('2.1 should deny student access to Admin User Management (403 Forbidden)', async () => {
      const res = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(403);
    });

    it('2.2 should allow Admin access to Admin User Management (200 OK)', async () => {
      const res = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
    });

    it('2.3 should deny student access to Admin Analytics (403 Forbidden)', async () => {
      const res = await request(app.getHttpServer())
        .get('/analytics/admin')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(403);
    });

    it('2.4 should allow Admin access to real computed Admin Analytics (200 OK)', async () => {
      const res = await request(app.getHttpServer())
        .get('/analytics/admin')
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data).toHaveProperty('totalUsers');
      expect(data).toHaveProperty('totalRevenue');
      expect(data).toHaveProperty('totalEnrollments');
      expect(data).toHaveProperty('activeCourses');
      expect(data).toHaveProperty('totalCertificates');
      expect(typeof data.totalRevenue).toBe('number');
    });

    it('2.5 should allow Instructor access to real Instructor Analytics (200 OK)', async () => {
      const res = await request(app.getHttpServer())
        .get('/analytics/instructor')
        .set('Authorization', `Bearer ${instructorAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data).toHaveProperty('totalCourses');
      expect(data).toHaveProperty('totalEnrollments');
      expect(data).toHaveProperty('averageRating');
      expect(data.totalCourses).toBeGreaterThanOrEqual(1);
    });

    it('2.6 should allow Student access to personal Student Analytics (200 OK)', async () => {
      const res = await request(app.getHttpServer())
        .get('/analytics/student')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data).toHaveProperty('enrolledCourses');
      expect(data).toHaveProperty('completedCourses');
      expect(data).toHaveProperty('xp');
      expect(data).toHaveProperty('level');
      expect(data.enrolledCourses).toBeGreaterThanOrEqual(1);
    });

    it('2.7 should allow Super Admin access to Platform Analytics (200 OK)', async () => {
      const res = await request(app.getHttpServer())
        .get('/analytics/platform')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data).toHaveProperty('totalTenants');
      expect(data).toHaveProperty('totalUsers');
      expect(data).toHaveProperty('totalCourses');
    });
  });

  // -------------------------------------------------------------
  // TEST SUITE 3: Tenant-Isolated Search
  // -------------------------------------------------------------
  describe('3. Unified Search Tenant Isolation', () => {
    it('3.1 should find tenant A course when searching within Tenant A context', async () => {
      const res = await request(app.getHttpServer())
        .get('/search?q=Neural')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      const found = data.results?.some((c: any) => c.id === courseAId || c.title?.includes('Neural'));
      expect(found).toBe(true);
    });

    it('3.2 should NEVER leak Tenant A course when searching within Tenant B context', async () => {
      const res = await request(app.getHttpServer())
        .get('/search?q=Neural')
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantBSlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      const leaked = data.results?.some((c: any) => c.id === courseAId || c.title?.includes('Neural'));
      expect(leaked).toBe(false);
    });
  });

  // -------------------------------------------------------------
  // TEST SUITE 4: Learning Path Full CRUD Implementation
  // -------------------------------------------------------------
  describe('4. Learning Path CRUD Operations', () => {
    let createdPathId: string;

    it('4.1 should create a new learning path via POST /learning-paths', async () => {
      const res = await request(app.getHttpServer())
        .post('/learning-paths')
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          title: 'Full Stack Deep Learning Track',
          description: 'End-to-end curriculum for production AI',
          category: 'AI & Data Science',
          price: 499,
          courseIds: [courseAId],
        });

      expect([200, 201]).toContain(res.status);
      const data = res.body.data || res.body;
      expect(data.title).toBe('Full Stack Deep Learning Track');
      createdPathId = data.id;
    });

    it('4.2 should list learning paths via GET /learning-paths', async () => {
      const res = await request(app.getHttpServer())
        .get('/learning-paths')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(Array.isArray(data)).toBe(true);
      const found = data.some((p: any) => p.id === createdPathId);
      expect(found).toBe(true);
    });

    it('4.3 should update learning path via PUT /learning-paths/:id', async () => {
      const res = await request(app.getHttpServer())
        .put(`/learning-paths/${createdPathId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          title: 'Advanced Full Stack Deep Learning Track',
          price: 599,
        });

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(data.title).toBe('Advanced Full Stack Deep Learning Track');
      expect(Number(data.price)).toBe(599);
    });

    it('4.4 should delete learning path via DELETE /learning-paths/:id', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/learning-paths/${createdPathId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);

      // Verify deletion
      const listRes = await request(app.getHttpServer())
        .get('/learning-paths')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      const data = listRes.body.data || listRes.body;
      const found = data.some((p: any) => p.id === createdPathId);
      expect(found).toBe(false);
    });
  });

  // -------------------------------------------------------------
  // TEST SUITE 5: Resource Toolkits Full CRUD Implementation
  // -------------------------------------------------------------
  describe('5. Resource Toolkits CRUD Operations', () => {
    let createdToolkitId: string;

    it('5.1 should create a new toolkit via POST /resources/toolkits', async () => {
      const res = await request(app.getHttpServer())
        .post('/resources/toolkits')
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug)
        .send({
          title: 'PyTorch Quick Reference Toolkit',
          description: 'Essential cheat sheets and starter notebooks',
          category: 'Reference',
          fileUrl: 'https://cdn.example.com/toolkits/pytorch-guide.pdf',
        });

      expect([200, 201]).toContain(res.status);
      const data = res.body.data || res.body;
      expect(data.title).toBe('PyTorch Quick Reference Toolkit');
      createdToolkitId = data.id;
    });

    it('5.2 should list toolkits via GET /resources/toolkits', async () => {
      const res = await request(app.getHttpServer())
        .get('/resources/toolkits')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);
      const data = res.body.data || res.body;
      expect(Array.isArray(data)).toBe(true);
      const found = data.some((t: any) => t.id === createdToolkitId);
      expect(found).toBe(true);
    });

    it('5.3 should delete toolkit via DELETE /resources/toolkits/:id', async () => {
      const res = await request(app.getHttpServer())
        .delete(`/resources/toolkits/${createdToolkitId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .set('x-tenant-slug', tenantASlug);

      expect(res.status).toBe(200);

      // Verify deletion
      const listRes = await request(app.getHttpServer())
        .get('/resources/toolkits')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantASlug);

      const data = listRes.body.data || listRes.body;
      const found = data.some((t: any) => t.id === createdToolkitId);
      expect(found).toBe(false);
    });
  });
});
