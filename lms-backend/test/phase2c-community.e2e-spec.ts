import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 2C — Community Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantSlug: string;
  let tenantId: string;

  let studentAId: string;
  let studentAToken: string;

  let studentBId: string;
  let studentBToken: string;

  let studentCId: string;
  let studentCToken: string;

  let createdGroupId: string;
  let connectionRequestId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 1. Create dedicated tenant
    tenantSlug = `community-test-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Community Learning Campus',
        slug: tenantSlug,
        customDomain: `${tenantSlug}.lms.local`,
      },
    });
    tenantId = tenant.id;

    // 2. Register Student A
    const aRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `studentA-${Date.now()}@community.local`,
        password: 'Password123!',
        firstName: 'Student',
        lastName: 'Alpha',
        role: 'STUDENT',
        tenantId,
      });
    studentAId = aRes.body.data?.userId || aRes.body.data?.user?.id || aRes.body.userId;
    studentAToken = aRes.body.data?.accessToken || aRes.body.accessToken;

    // 3. Register Student B
    const bRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `studentB-${Date.now()}@community.local`,
        password: 'Password123!',
        firstName: 'Student',
        lastName: 'Beta',
        role: 'STUDENT',
        tenantId,
      });
    studentBId = bRes.body.data?.userId || bRes.body.data?.user?.id || bRes.body.userId;
    studentBToken = bRes.body.data?.accessToken || bRes.body.accessToken;

    // 4. Register Student C (Outsider for group authorization checks)
    const cRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `studentC-${Date.now()}@community.local`,
        password: 'Password123!',
        firstName: 'Student',
        lastName: 'Gamma',
        role: 'STUDENT',
        tenantId,
      });
    studentCId = cRes.body.data?.userId || cRes.body.data?.user?.id || cRes.body.userId;
    studentCToken = cRes.body.data?.accessToken || cRes.body.accessToken;
  });

  afterAll(async () => {
    try {
      if (createdGroupId) {
        await (prisma as any).communityMessage.deleteMany({
          where: { groupId: createdGroupId },
        });
        await (prisma as any).studyGroupMember.deleteMany({
          where: { groupId: createdGroupId },
        });
        await (prisma as any).studyGroup.deleteMany({
          where: { id: createdGroupId },
        });
      }
      await (prisma as any).communityMessage.deleteMany({
        where: {
          OR: [
            { senderId: { in: [studentAId, studentBId, studentCId] } },
            { receiverId: { in: [studentAId, studentBId, studentCId] } },
          ],
        },
      });
      await (prisma as any).studentConnection.deleteMany({
        where: {
          OR: [
            { userAId: { in: [studentAId, studentBId, studentCId] } },
            { userBId: { in: [studentAId, studentBId, studentCId] } },
          ],
        },
      });
      await (prisma as any).studentConnectionRequest.deleteMany({
        where: {
          OR: [
            { senderId: { in: [studentAId, studentBId, studentCId] } },
            { receiverId: { in: [studentAId, studentBId, studentCId] } },
          ],
        },
      });
      await (prisma as any).user.deleteMany({
        where: { id: { in: [studentAId, studentBId, studentCId] } },
      });
      await (prisma as any).tenant.delete({
        where: { id: tenantId },
      });
    } catch (_) {}
    await app.close();
  });

  describe('1. Community Home & Aggregator', () => {
    it('should return aggregated home feed with dynamic peers and real groups', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/community/home')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.recommendedConnections)).toBe(true);
      expect(Array.isArray(res.body.studyGroups)).toBe(true);
      expect(Array.isArray(res.body.leaderboard)).toBe(true);
    });
  });

  describe('2. Peer Connections Workflow', () => {
    it('should send a connection request from Student A to Student B', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/community/connect')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ receiverId: studentBId });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.senderId).toBe(studentAId);
      expect(res.body.receiverId).toBe(studentBId);
      expect(res.body.status).toBe('PENDING');
      connectionRequestId = res.body.id;
    });

    it('should list pending incoming connection requests for Student B', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/community/connections/requests')
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((r: any) => r.id === connectionRequestId);
      expect(found).toBeDefined();
    });

    it('should accept connection request by Student B', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/community/connect/accept')
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ requestId: connectionRequestId });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });

    it('should return Student B in Student A’s active connections', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/community/connections')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      const found = res.body.find((c: any) => c.id === studentBId);
      expect(found).toBeDefined();
    });
  });

  describe('3. Persistent 1-on-1 Direct Messaging', () => {
    it('should persist a direct message from Student A to Student B', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/community/messages')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          receiverId: studentBId,
          content: 'Hello Student B, let us collaborate on the project!',
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.content).toBe('Hello Student B, let us collaborate on the project!');
      expect(res.body.senderId).toBe(studentAId);
      expect(res.body.receiverId).toBe(studentBId);
    });

    it('should retrieve conversation history between Student A and Student B', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/community/messages/${studentAId}`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      expect(res.body[0].content).toContain('collaborate on the project');
    });
  });

  describe('4. Study Groups & Member Authorization', () => {
    it('should create a study group and automatically add creator as ADMIN member', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/community/groups')
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          title: 'Algorithms & Data Structures Circle',
          description: 'Focus on LeetCode dynamic programming and graphs.',
          category: 'Computer Science',
        });

      expect(res.status).toBe(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.title).toBe('Algorithms & Data Structures Circle');
      createdGroupId = res.body.id;

      // Verify creator is member
      const membersRes = await supertest(app.getHttpServer())
        .get(`/community/groups/${createdGroupId}/members`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(membersRes.status).toBe(200);
      expect(membersRes.body.length).toBe(1);
      expect(membersRes.body[0].userId).toBe(studentAId);
      expect(membersRes.body[0].role).toBe('ADMIN');
    });

    it('should allow Student B to join the study group', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/community/groups/${createdGroupId}/join`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);

      const membersRes = await supertest(app.getHttpServer())
        .get(`/community/groups/${createdGroupId}/members`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(membersRes.status).toBe(200);
      expect(membersRes.body.length).toBe(2);
    });

    it('should allow group members to post and read group messages', async () => {
      const postRes = await supertest(app.getHttpServer())
        .post(`/community/groups/${createdGroupId}/messages`)
        .set('Authorization', `Bearer ${studentBToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ content: 'Welcome everyone! Let us review question 3.' });

      expect(postRes.status).toBe(201);
      expect(postRes.body.groupId).toBe(createdGroupId);

      const getRes = await supertest(app.getHttpServer())
        .get(`/community/groups/${createdGroupId}/messages`)
        .set('Authorization', `Bearer ${studentAToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(getRes.status).toBe(200);
      expect(Array.isArray(getRes.body)).toBe(true);
      expect(getRes.body.length).toBeGreaterThanOrEqual(1);
      expect(getRes.body[0].content).toContain('question 3');
    });

    it('should reject non-member (Student C) from posting messages to the group', async () => {
      const res = await supertest(app.getHttpServer())
        .post(`/community/groups/${createdGroupId}/messages`)
        .set('Authorization', `Bearer ${studentCToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ content: 'Unauthorized intruder message.' });

      expect(res.status).toBe(403);
    });

    it('should reject non-member (Student C) from reading messages in the group', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/community/groups/${createdGroupId}/messages`)
        .set('Authorization', `Bearer ${studentCToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(403);
    });
  });
});
