import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import supertest from 'supertest';
import * as crypto from 'crypto';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Phase 2D — E-Commerce & Subscriptions Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let tenantSlug: string;
  let tenantId: string;

  let studentId: string;
  let studentToken: string;

  let instructorId: string;
  let courseId: string;
  let marketplaceProductId: string;

  let createdOrderId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);

    // 1. Create dedicated tenant
    tenantSlug = `ecommerce-test-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Commerce Tech University',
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
        email: `instructor-${Date.now()}@commerce.local`,
        password: 'Password123!',
        firstName: 'Merchant',
        lastName: 'Teacher',
        role: 'INSTRUCTOR',
        tenantId,
      });
    instructorId = instRes.body.data?.userId || instRes.body.data?.user?.id || instRes.body.userId;

    // 3. Register Student
    const stuRes = await supertest(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `student-${Date.now()}@commerce.local`,
        password: 'Password123!',
        firstName: 'Buyer',
        lastName: 'Customer',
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
        title: 'Microservices & Distributed Transactions',
        slug: `microservices-${Date.now()}`,
        price: 999.0,
        status: 'PUBLISHED',
      },
    });
    courseId = course.id;

    // 5. Create Marketplace Product
    const product = await (prisma as any).marketplaceProduct.create({
      data: {
        tenantId,
        title: 'Microservices & Distributed Transactions Bundle',
        instructorName: 'Merchant Teacher',
        productType: 'COURSE',
        thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
        description: 'Interactive online course with video lessons and certificates.',
        price: 1299.0,
        discountPrice: 999.0,
        category: 'Computer Science',
      },
    });
    marketplaceProductId = product.id;
  });

  afterAll(async () => {
    try {
      await (prisma as any).invoice.deleteMany({
        where: { tenantId },
      });
      await (prisma as any).orderItem.deleteMany({
        where: { courseId },
      });
      await (prisma as any).payment.deleteMany({
        where: { tenantId },
      });
      await (prisma as any).order.deleteMany({
        where: { tenantId },
      });
      await (prisma as any).enrollment.deleteMany({
        where: { userId: studentId },
      });
      await (prisma as any).coursePurchase.deleteMany({
        where: { userId: studentId },
      });
      await (prisma as any).marketplaceCartItem.deleteMany({
        where: { userId: studentId },
      });
      await (prisma as any).marketplaceOrder.deleteMany({
        where: { tenantId },
      });
      await (prisma as any).marketplaceProduct.deleteMany({
        where: { id: marketplaceProductId },
      });
      await (prisma as any).course.deleteMany({
        where: { id: courseId },
      });
      await (prisma as any).tenantSubscription.deleteMany({
        where: { tenantId },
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

  describe('1. Cart & Marketplace Operations', () => {
    it('should add product to cart and compute subtotal + GST', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/marketplace/cart')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ productId: marketplaceProductId });

      expect(res.status).toBe(201);
      expect(res.body.itemCount).toBe(1);
      expect(res.body.subtotal).toBe(999.0);
      expect(res.body.gstAmount).toBe(179.82);
      expect(res.body.totalAmount).toBe(1178.82);
    });

    it('should validate and apply coupon SUMMER30 with discount', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/marketplace/coupons/apply')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ code: 'SUMMER30', subtotal: 999.0 });

      expect(res.status).toBe(200);
      expect(res.body.valid).toBe(true);
      expect(res.body.discountPct).toBe(30);
      expect(res.body.discountAmount).toBeGreaterThan(0);
    });

    it('should complete marketplace checkout and auto-enroll student', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/marketplace/checkout')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ paymentMethod: 'UPI', couponCode: 'SUMMER30' });

      expect(res.status).toBe(201);
      expect(res.body.orderId).toBeDefined();
      expect(res.body.status).toBe('COMPLETED');

      // Verify cart was cleared
      const cartRes = await supertest(app.getHttpServer())
        .get('/marketplace/cart')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(cartRes.body.itemCount).toBe(0);
    });
  });

  describe('2. Direct Order Creation & GST Invoice Generation', () => {
    it('should create Razorpay Order with server-side price calculation and GST', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/create-razorpay-order')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({ courseIds: [courseId] });

      expect(res.status).toBe(201);
      expect(res.body.orderId).toBeDefined();
      expect(res.body.razorpayOrderId).toBeDefined();
      expect(res.body.subtotal).toBe(999.0);
      expect(res.body.gstAmount).toBe(179.82);
      expect(res.body.amount).toBe(1178.82);
      createdOrderId = res.body.orderId;
    });

    it('should verify payment with valid HMAC signature and generate GST invoice', async () => {
      const secret = 'eOezVRqfyJyXhYahslj2LT5Y';
      const paymentId = `pay_test_${Date.now()}`;
      const rzpOrderId = `order_${Date.now()}`;

      // Update order with razorpayOrderId for strict signature check
      await (prisma as any).order.update({
        where: { id: createdOrderId },
        data: { transactionId: rzpOrderId },
      });

      const signature = crypto
        .createHmac('sha256', secret)
        .update(`${rzpOrderId}|${paymentId}`)
        .digest('hex');

      const res = await supertest(app.getHttpServer())
        .post('/payment/verify')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          orderId: createdOrderId,
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: signature,
          paymentMethod: 'NET_BANKING',
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.orderId).toBe(createdOrderId);

      // Verify GST Invoice was created in DB
      const invoice = await (prisma as any).invoice.findFirst({
        where: { orderId: createdOrderId },
      });
      expect(invoice).toBeDefined();
      expect(invoice.invoiceNumber).toContain('INV-');
      expect(Number(invoice.totalTax)).toBeGreaterThan(0);
    });

    it('should retrieve generated GST invoice details via GET /payment/invoice/:orderId', async () => {
      const res = await supertest(app.getHttpServer())
        .get(`/payment/invoice/${createdOrderId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.orderId).toBe(createdOrderId);
      expect(res.body.data.invoiceNumber).toBeDefined();
      expect(Number(res.body.data.cgstAmount)).toBeGreaterThan(0);
      expect(Number(res.body.data.sgstAmount)).toBeGreaterThan(0);
    });
  });

  describe('3. Order Lifecycle, Refunds & Reconciliation', () => {
    it('should process order refund and revoke enrollments', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/refund')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          orderId: createdOrderId,
          reason: 'Accidental purchase',
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');

      // Verify Order status is REFUNDED
      const order = await (prisma as any).order.findUnique({
        where: { id: createdOrderId },
      });
      expect(order.status).toBe('REFUNDED');

      // Verify course purchase is REVOKED
      const purchase = await (prisma as any).coursePurchase.findFirst({
        where: { userId: studentId, courseId },
      });
      expect(purchase.accessStatus).toBe('REVOKED');
    });

    it('should execute reconciliation scan', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/reconcile')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(typeof res.body.totalPendingScanned).toBe('number');
    });
  });

  describe('4. Tenant SaaS Subscriptions', () => {
    it('should create or update tenant subscription plan', async () => {
      const res = await supertest(app.getHttpServer())
        .post('/payment/subscription')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug)
        .send({
          planName: 'Enterprise Growth Tier',
          maxActiveStudents: 1500,
          maxStorageGB: 100.0,
          monthlyPrice: 4999.0,
          enabledFeatures: ['COURSES', 'LIVEKIT', 'COMMUNITY', 'AI_TUTOR'],
        });

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
      expect(res.body.data.planName).toBe('Enterprise Growth Tier');
      expect(res.body.data.maxActiveStudents).toBe(1500);
    });

    it('should retrieve active subscription plan for tenant', async () => {
      const res = await supertest(app.getHttpServer())
        .get('/payment/subscription')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-slug', tenantSlug);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.planName).toBe('Enterprise Growth Tier');
    });
  });
});
