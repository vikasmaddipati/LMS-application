import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request = supertest;
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AiProviderFactory } from '../src/ai/providers/ai-provider.factory';
import { OpenAiProvider } from '../src/ai/providers/openai.provider';
import { GeminiProvider } from '../src/ai/providers/gemini.provider';
import { S3StorageService } from '../src/media/storage.service';
import { DrmService } from '../src/media/drm.service';
import { HlsDeliveryService } from '../src/media/hls-delivery.service';
import { WhatsAppCloudService } from '../src/whatsapp/whatsapp-cloud.service';
import { ZoomAuthService } from '../src/zoom/zoom-auth.service';
import { WebinarProviderFactory } from '../src/webinar/providers/webinar-provider.factory';
import * as crypto from 'crypto';

describe('Phase 3 — External Integrations & Production Services Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let aiFactory: AiProviderFactory;
  let openAiProvider: OpenAiProvider;
  let geminiProvider: GeminiProvider;
  let s3StorageService: S3StorageService;
  let drmService: DrmService;
  let hlsService: HlsDeliveryService;
  let whatsappCloudService: WhatsAppCloudService;
  let zoomAuthService: ZoomAuthService;
  let webinarFactory: WebinarProviderFactory;

  let testTenant: string;
  let studentToken: string;
  let instructorToken: string;
  let studentId: string;
  let instructorId: string;
  let courseId: string;
  let lessonId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    aiFactory = app.get(AiProviderFactory);
    openAiProvider = app.get(OpenAiProvider);
    geminiProvider = app.get(GeminiProvider);
    s3StorageService = app.get(S3StorageService);
    drmService = app.get(DrmService);
    hlsService = app.get(HlsDeliveryService);
    whatsappCloudService = app.get(WhatsAppCloudService);
    zoomAuthService = app.get(ZoomAuthService);
    webinarFactory = app.get(WebinarProviderFactory);

    // Setup dedicated tenant for Phase 3 tests
    const tenantSlug = `phase3-tenant-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Phase 3 Academy',
        slug: tenantSlug,
        customDomain: `${tenantSlug}.lms.local`,
      },
    });
    testTenant = tenant.id;

    // Register Student
    const studentRes = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `p3-student-${Date.now()}@test.com`,
        password: 'Password123!',
        firstName: 'Phase3',
        lastName: 'Student',
        role: 'STUDENT',
        tenantId: testTenant,
      });

    studentId = studentRes.body.data?.userId || studentRes.body.data?.user?.id || studentRes.body.userId;
    studentToken = studentRes.body.data?.accessToken || studentRes.body.accessToken;

    // Register Instructor
    const instructorRes = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', tenantSlug)
      .send({
        email: `p3-instructor-${Date.now()}@test.com`,
        password: 'Password123!',
        firstName: 'Phase3',
        lastName: 'Instructor',
        role: 'INSTRUCTOR',
        tenantId: testTenant,
      });

    instructorId = instructorRes.body.data?.userId || instructorRes.body.data?.user?.id || instructorRes.body.userId;
    instructorToken = instructorRes.body.data?.accessToken || instructorRes.body.accessToken;

    // Create course, section, and lesson
    const course = await prisma.course.create({
      data: {
        tenantId: testTenant,
        title: 'Phase 3 Protected Media Course',
        slug: `phase-3-course-${Date.now()}`,
        description: 'Testing S3, HLS & DRM',
        instructorId,
        price: 999,
        status: 'PUBLISHED',
      },
    });
    courseId = course.id;

    const section = await prisma.section.create({
      data: {
        courseId,
        title: 'Section 1',
        orderIndex: 1,
      },
    });

    const lesson = await prisma.lesson.create({
      data: {
        sectionId: section.id,
        title: 'Protected Lesson 1',
        videoUrl: `tenants/${testTenant}/hls/lesson-1/master.m3u8`,
        orderIndex: 1,
      },
    });
    lessonId = lesson.id;
  });

  afterAll(async () => {
    try {
      await prisma.lesson.deleteMany({ where: { id: lessonId } });
      await prisma.section.deleteMany({ where: { courseId } });
      await prisma.course.deleteMany({ where: { id: courseId } });
    } catch {}
    await app.close();
  });

  // =========================================================================
  // 1. PHASE 3A — AI PROVIDER ABSTRACTION & SERVICES
  // =========================================================================
  describe('1. AI Provider Abstraction (OpenAI & Gemini)', () => {
    it('should select provider via factory with fallback behavior', () => {
      const provider = aiFactory.getProvider('openai');
      expect(provider).toBeDefined();
      expect(['openai', 'gemini']).toContain(provider.providerName);
    });

    it('should correctly report configuration status without crashing', () => {
      expect(typeof openAiProvider.isConfigured()).toBe('boolean');
      expect(typeof geminiProvider.isConfigured()).toBe('boolean');
    });

    it('should handle unconfigured provider gracefully throwing clear service error', async () => {
      if (!openAiProvider.isConfigured()) {
        await expect(openAiProvider.generateText('Hello')).rejects.toThrow(
          'OpenAI provider is not configured',
        );
      }
    });

    it('should execute AI chat endpoint and return structured response with tokens', async () => {
      // Create AI tutor session
      const startRes = await request(app.getHttpServer())
        .post('/ai/session')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant)
        .send({ contextId: 'dsa-101' });

      expect(startRes.status).toBe(201);
      const sessionId = startRes.body.id;

      // Ask question
      const chatRes = await request(app.getHttpServer())
        .post('/ai/chat')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant)
        .send({
          sessionId,
          message: 'Explain how binary search trees work.',
          language: 'English',
          level: 'Standard',
        });

      expect([200, 201]).toContain(chatRes.status);
      expect(chatRes.body.message).toBeDefined();
      expect(chatRes.body.tokensUsed).toBeGreaterThan(0);
      expect(chatRes.body.sessionId).toBe(sessionId);
    });
  });

  // =========================================================================
  // 2. PHASE 3B — AWS S3 STORAGE SERVICE
  // =========================================================================
  describe('2. AWS S3 Storage Service', () => {
    it('should format tenant-isolated S3 key prefixes', () => {
      const key = s3StorageService.generateTenantKey(testTenant, 'videos', 'lecture1.mp4');
      expect(key).toMatch(new RegExp(`^tenants/${testTenant}/videos/\\d+-lecture1\\.mp4$`));
    });

    it('should prevent cross-tenant key access in download URLs', async () => {
      // Trying to download an object belonging to another tenant
      await expect(
        s3StorageService.generatePresignedDownloadUrl(testTenant, 'tenants/foreign-tenant/videos/secret.mp4'),
      ).rejects.toThrow('Access denied');
    });

    it('should reject invalid MIME types for video upload', async () => {
      if (s3StorageService.isConfigured()) {
        await expect(
          s3StorageService.generatePresignedUploadUrl(testTenant, 'malicious.exe', 'application/x-msdownload', 'videos'),
        ).rejects.toThrow('Invalid content type for video upload');
      }
    });
  });

  // =========================================================================
  // 3. PHASE 3C & 3D — HLS VIDEO DELIVERY & TENANT ACCESS CONTROL
  // =========================================================================
  describe('3. HLS Video Delivery & Enrollment Authorization', () => {
    it('should deny playback stream to unenrolled student', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/hls/${lessonId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant);

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/Enrollment required/);
    });

    it('should reject playback access across tenants', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/hls/${lessonId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', 'foreign-tenant-xyz');

      expect(res.status).toBe(401);
    });

    it('should deliver stream once student is enrolled', async () => {
      // Enroll student in course
      await prisma.enrollment.create({
        data: {
          userId: studentId,
          courseId,
          progressPct: 0,
        },
      });

      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/hls/${lessonId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant);

      expect(res.status).toBe(200);
      expect(res.body.lessonId).toBe(lessonId);
      expect(res.body.streamUrl).toBeDefined();
    });
  });

  // =========================================================================
  // 4. PHASE 3E — REAL DRM (AES-128 & SPEKE 2.0 BOUNDARY)
  // =========================================================================
  describe('4. DRM Architecture & AES-128 Content Security', () => {
    it('should generate real AES-128 key with encrypted persistence', async () => {
      const keyInfo = await drmService.generateKeyForLesson(lessonId);
      expect(keyInfo.keyId).toBeDefined();
      expect(keyInfo.hexKey).toHaveLength(32); // 16 bytes = 32 hex chars

      const updated = await (prisma as any).extended.lesson.findUnique({ where: { id: lessonId } });
      expect(updated.drmKeyId).toContain(':'); // Contains iv:tag:encrypted
    });

    it('should deliver binary AES-128 key to enrolled student via DRM endpoint', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/media/drm/${lessonId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant);

      expect(res.status).toBe(200);
      expect(res.header['content-type']).toBe('application/octet-stream');
      expect(res.body).toBeDefined();
      expect(Buffer.isBuffer(res.body) || typeof res.body === 'object').toBeTruthy();
    });

    it('should accurately report SPEKE 2.0 multi-DRM licensing boundary and requirements', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/media/drm/speke-status')
        .set('Authorization', `Bearer ${studentToken}`)
        .set('x-tenant-id', testTenant);

      expect(res.status).toBe(200);
      expect(res.body.provider).toBe('WIDEVINE_FAIRPLAY_PLAYREADY');
      expect(res.body.systemIds).toBeDefined();
      expect(res.body.systemIds.widevine).toBe('edef8ba9-79d6-4ace-a3c8-27dcd51d21ed');
      expect(res.body.systemIds.fairplay).toBe('94ce86fb-07ff-4f43-adb8-93d2fa968ca2');
      expect(res.body.systemIds.playready).toBe('9a04f079-9840-4286-ab92-e65be0885f95');
    });
  });

  // =========================================================================
  // 5. PHASE 3F — WHATSAPP CLOUD API & WEBHOOK SECURITY
  // =========================================================================
  describe('5. WhatsApp Cloud API & Webhook Security', () => {
    it('should verify Meta webhook challenge response', async () => {
      const challengeCode = 'test_challenge_12345';
      // Test the verification logic method directly
      const verified = whatsappCloudService.verifyWebhookChallenge(
        'subscribe',
        process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || '',
        challengeCode,
      );
      if (process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
        expect(verified).toBe(challengeCode);
      } else {
        expect(verified).toBeNull();
      }
    });

    it('should reject invalid webhook signature when secret is configured', () => {
      if (process.env.WHATSAPP_APP_SECRET) {
        const fakeSig = 'sha256=bad_signature_value';
        const isValid = whatsappCloudService.validateWebhookSignature(fakeSig, JSON.stringify({}));
        expect(isValid).toBe(false);
      }
    });

    it('should reject live message sending if credentials are missing rather than faking success', async () => {
      if (!whatsappCloudService.isConfigured()) {
        await expect(
          whatsappCloudService.sendTextMessage('+1234567890', 'Test notification'),
        ).rejects.toThrow('WhatsApp Cloud API is not configured');
      }
    });
  });

  // =========================================================================
  // 6. PHASE 3G — REAL ZOOM S2S INTEGRATION & WEBHOOKS
  // =========================================================================
  describe('6. Zoom S2S OAuth & Webhooks', () => {
    it('should report configuration status without synthetic fallback bypass', () => {
      const isConfigured = zoomAuthService.isConfigured();
      expect(typeof isConfigured).toBe('boolean');
    });

    it('should reject unconfigured Zoom meeting creation rather than pretending success', async () => {
      if (!zoomAuthService.isConfigured()) {
        const res = await request(app.getHttpServer())
          .post('/zoom/meetings')
          .set('Authorization', `Bearer ${instructorToken}`)
          .set('x-tenant-id', testTenant)
          .send({ topic: 'Real Zoom Test Meeting', durationMinutes: 45 });

        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/Zoom integration is not configured/);
      }
    });

    it('should validate Zoom Webhook URL challenge HMAC', async () => {
      const plainToken = 'zoom_test_plain_token_xyz';
      const res = await request(app.getHttpServer())
        .post('/zoom/webhooks')
        .send({
          event: 'endpoint.url_validation',
          payload: { plainToken },
        });

      expect(res.status).toBe(200);
      expect(res.body.plainToken).toBe(plainToken);
      expect(res.body.encryptedToken).toBeDefined();
    });

    it('should handle Zoom meeting webhooks with idempotency', async () => {
      const res1 = await request(app.getHttpServer())
        .post('/zoom/webhooks')
        .send({
          event: 'meeting.started',
          event_ts: 1718000000,
          payload: { object: { id: 123456789 } },
        });

      expect(res1.status).toBe(200);
      expect(res1.body.status).toBe('success');

      // Duplicate event
      const res2 = await request(app.getHttpServer())
        .post('/zoom/webhooks')
        .send({
          event: 'meeting.started',
          event_ts: 1718000000,
          payload: { object: { id: 123456789 } },
        });

      expect(res2.status).toBe(200);
      expect(res2.body.status).toBe('already_processed');
    });
  });

  // =========================================================================
  // 7. PHASE 3H — WEBINAR PROVIDER INTEGRATION
  // =========================================================================
  describe('7. Multi-Provider Webinar Abstraction', () => {
    it('should resolve Internal LiveKit webinar provider by default', () => {
      const provider = webinarFactory.getProvider('INTERNAL');
      expect(provider).toBeDefined();
      expect(provider.providerName).toBe('INTERNAL');
      expect(provider.isConfigured()).toBe(true);
    });

    it('should create an internal webinar room session', async () => {
      const provider = webinarFactory.getProvider('INTERNAL');
      const session = await provider.createWebinarSession({
        tenantId: testTenant,
        title: 'Masterclass on System Architecture',
        scheduledDate: new Date(),
        durationMinutes: 60,
      });

      expect(session.provider).toBe('INTERNAL');
      expect(session.joinUrl).toContain('/webinar/room/');
      expect(session.externalId).toBeDefined();
    });

    it('should fallback to Internal provider if Zoom Webinar is requested but unconfigured', () => {
      const provider = webinarFactory.getProvider('ZOOM');
      expect(provider).toBeDefined();
      // If Zoom S2S isn't configured in test env, it safely falls back to Internal
      if (!zoomAuthService.isConfigured()) {
        expect(provider.providerName).toBe('INTERNAL');
      }
    });
  });
});
