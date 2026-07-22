import { Test, TestingModule } from '@nestjs/common';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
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
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
    
    // Clean up
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();

    // 1. Create two separate tenants
    const tenantA = await prisma.tenant.create({ data: { name: 'Tenant A', customDomain: 'a.local' } });
    const tenantB = await prisma.tenant.create({ data: { name: 'Tenant B', customDomain: 'b.local' } });
    tenantAId = tenantA.id;
    tenantBId = tenantB.id;

    // 2. Register users via REST API to ensure auth works
    const resA = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'admin@a.local', password: 'password', tenantId: tenantA.id });
    
    const resB = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'admin@b.local', password: 'password', tenantId: tenantB.id });

    tenantAAdminToken = resA.body.accessToken;
    tenantBAdminToken = resB.body.accessToken;
    userInTenantA = resA.body.user.id;
    userInTenantB = resB.body.user.id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();
    await app.close();
  });

  it('Assert 1: Calling GET /api/v1/users returns only Tenant A users', async () => {
    // Note: this assumes you have a UsersController returning users
    // If not, this acts as a blueprint for when that controller is created
    const response = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${tenantAAdminToken}`)
      .expect(200);
      
    // Assert array only has tenant A users
    expect(response.body).toBeInstanceOf(Array);
    response.body.forEach((user: any) => {
      expect(user.tenantId).toBe(tenantAId);
    });
  });

  it('Assert 2: Attempting to query GET /api/v1/users/:tenantBUserId returns 404', async () => {
    // Tenant A token trying to fetch Tenant B user
    await request(app.getHttpServer())
      .get(`/api/v1/users/${userInTenantB}`)
      .set('Authorization', `Bearer ${tenantAAdminToken}`)
      .expect(404);
  });
});
