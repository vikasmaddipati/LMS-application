import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 2A — Parent Portal Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantSlug: string;
  let tenantId: string;

  let parentId: string;
  let parentToken: string;

  let student1Id: string;
  let student1Email: string;
  let student1Token: string;

  let student2Id: string;
  let student2Email: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 1. Create a dedicated tenant
    tenantSlug = `parent-portal-test-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Parent Academy',
        slug: tenantSlug,
        customDomain: `${tenantSlug}.lms.local`,
      },
    });
    tenantId = tenant.id;

    // 2. Register a Parent account
    const parentRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `parent-${Date.now()}@test.com`,
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'PARENT',
        tenantId,
      });
    parentId = parentRes.body.data?.userId || parentRes.body.data?.user?.id || parentRes.body.userId;
    parentToken = parentRes.body.data?.accessToken || parentRes.body.accessToken;

    // 3. Register Student 1
    student1Email = `child1-${Date.now()}@test.com`;
    const s1Res = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: student1Email,
        password: 'Password123!',
        firstName: 'Alex',
        lastName: 'Doe',
        role: 'STUDENT',
        tenantId,
      });
    student1Id = s1Res.body.data?.userId || s1Res.body.data?.user?.id || s1Res.body.userId;
    student1Token = s1Res.body.data?.accessToken || s1Res.body.accessToken;

    // 4. Register Student 2 (an unrelated student)
    student2Email = `otherstudent-${Date.now()}@test.com`;
    const s2Res = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: student2Email,
        password: 'Password123!',
        firstName: 'Stranger',
        lastName: 'Smith',
        role: 'STUDENT',
        tenantId,
      });
    student2Id = s2Res.body.data?.userId || s2Res.body.data?.user?.id || s2Res.body.userId;
  });

  afterAll(async () => {
    try {
      await (prisma as any).studentProfile.deleteMany({
        where: { userId: { in: [student1Id, student2Id, parentId] } },
      });
      await (prisma as any).user.deleteMany({
        where: { id: { in: [parentId, student1Id, student2Id] } },
      });
      await (prisma as any).tenant.delete({
        where: { id: tenantId },
      });
    } catch (e) {
      // ignore teardown error
    }
    await app.close();
  });

  describe('1. Child Linking & Listing', () => {
    it('should link a student to a parent using student email', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/users/parent/children/link')
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          studentEmailOrId: student1Email,
          relationship: 'Father',
        });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.child.id).toBe(student1Id);
      expect(res.body.child.relationship).toBe('Father');
    });

    it('should retrieve linked children list for the parent', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/users/parent/children')
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((c: any) => c.id === student1Id);
      expect(found).toBeDefined();
      expect(found.name).toContain('Alex');
    });
  });

  describe('2. Parent Insights & Command Center', () => {
    it('should get consolidated parent insights for the linked child', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/users/parent/insights?childId=${student1Id}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.childId).toBe(student1Id);
      expect(res.body.academicHealth).toBeDefined();
      expect(typeof res.body.academicHealth.score).toBe('number');
      expect(res.body.gpa).toBeDefined();
      expect(res.body.attendance).toBeDefined();
      expect(Array.isArray(res.body.todaySchedule)).toBe(true);
      expect(Array.isArray(res.body.actionRequired)).toBe(true);
      expect(typeof res.body.aiInsights).toBe('string');
    });

    it('should deny access if parent tries to query an unlinked student', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/users/parent/insights?childId=${student2Id}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      // Should be 403 Forbidden because student2 is not linked to this parent
      expect(res.status).toBe(403);
    });
  });

  describe('3. Academic Progress & Attendance & Fees', () => {
    it('should fetch real academic progress data for linked child', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/users/parent/academics?childId=${student1Id}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.childId).toBe(student1Id);
      expect(Array.isArray(res.body.subjectData)).toBe(true);
      expect(Array.isArray(res.body.recentGrades)).toBe(true);
    });

    it('should fetch attendance data for linked child', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/users/parent/attendance?childId=${student1Id}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.childId).toBe(student1Id);
      expect(typeof res.body.overallRate).toBe('number');
      expect(Array.isArray(res.body.weeklyData)).toBe(true);
    });

    it('should fetch fee ledger and invoices for linked child', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/users/parent/fees?childId=${student1Id}`)
        .set('Authorization', `Bearer ${parentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.childId).toBe(student1Id);
      expect(res.body.totalOutstanding).toBeDefined();
      expect(res.body.totalPaidYtd).toBeDefined();
      expect(Array.isArray(res.body.invoices)).toBe(true);
      expect(Array.isArray(res.body.breakdown)).toBe(true);
    });
  });

  describe('4. Role & Authorization Enforcement', () => {
    it('should reject non-parent users (students) from accessing parent endpoints', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/users/parent/insights')
        .set('Authorization', `Bearer ${student1Token}`)
        .set('x-tenant-slug', tenantSlug);

      // Student does not have PARENT or ADMIN role
      expect(res.status).toBe(403);
    });
  });
});
