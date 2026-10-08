import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('Tenant Isolation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantAId: string;
  let tenantBId: string;
  let tenantAAdminToken: string;
  let tenantBAdminToken: string;
  let userInTenantA: string;
  let userInTenantB: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // Clean up previous test run if exists
    await prisma.user.deleteMany({ where: { email: { in: ['admin@a.local', 'admin@b.local'] } } }).catch(() => {});
    await prisma.tenant.deleteMany({ where: { customDomain: { in: ['a.local', 'b.local'] } } }).catch(() => {});

    // 1. Create two separate tenants
    const unique = Date.now();
    const tenantA = await prisma.tenant.create({
      data: { name: 'Tenant A', slug: `tenant-a-${unique}`, customDomain: 'a.local' },
    });
    const tenantB = await prisma.tenant.create({
      data: { name: 'Tenant B', slug: `tenant-b-${unique}`, customDomain: 'b.local' },
    });
    tenantAId = tenantA.id;
    tenantBId = tenantB.id;

    // 2. Register users via REST API to ensure auth works
    const resA = await supertest(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'AdminA',
        email: `admin-${unique}@a.local`,
        password: 'Password123!',
        role: 'ADMIN',
        tenantId: tenantA.id,
      });

    const resB = await supertest(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'AdminB',
        email: `admin-${unique}@b.local`,
        password: 'Password123!',
        role: 'ADMIN',
        tenantId: tenantB.id,
      });

    const dataA = resA.body.data || resA.body;
    const dataB = resB.body.data || resB.body;
    tenantAAdminToken = dataA.accessToken;
    tenantBAdminToken = dataB.accessToken;
    userInTenantA = dataA.user.id;
    userInTenantB = dataB.user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { contains: '@a.local' } } }).catch(() => {});
    await prisma.user.deleteMany({ where: { email: { contains: '@b.local' } } }).catch(() => {});
    await prisma.tenant.deleteMany({ where: { customDomain: { in: ['a.local', 'b.local'] } } }).catch(() => {});
    await app.close();
  });

  it('Assert 1: Calling GET /api/v1/users returns only Tenant A users', async () => {
    const response = await supertest(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${tenantAAdminToken}`)
      .expect(200);

    // Assert array only has tenant A users
    const users = Array.isArray(response.body)
      ? response.body
      : (response.body.data?.data || response.body.data || []);
    expect(users).toBeInstanceOf(Array);
    users.forEach((user: any) => {
      expect(user.tenantId).toBe(tenantAId);
    });
  });

  it('Assert 2: Attempting to query GET /api/v1/users/:tenantBUserId returns 404', async () => {
    // Tenant A token trying to fetch Tenant B user
    await supertest(app.getHttpServer())
      .get(`/api/v1/users/${userInTenantB}`)
      .set('Authorization', `Bearer ${tenantAAdminToken}`)
      .expect(404);
  });
});
