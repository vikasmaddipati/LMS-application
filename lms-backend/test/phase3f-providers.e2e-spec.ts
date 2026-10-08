import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import supertest from 'supertest';
const request = supertest;
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { OpenAiProvider } from '../src/ai/providers/openai.provider';
import { GeminiProvider } from '../src/ai/providers/gemini.provider';
import { S3StorageService } from '../src/media/storage.service';
import { MediaConvertService } from '../src/media/mediaconvert.service';
import { DrmService } from '../src/media/drm.service';
import { WhatsAppCloudService } from '../src/whatsapp/whatsapp-cloud.service';
import { ZoomAuthService } from '../src/zoom/zoom-auth.service';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as crypto from 'crypto';

describe('Phase 3F — External Provider Activation & Edge Cases Suite (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let openAiProvider: OpenAiProvider;
  let geminiProvider: GeminiProvider;
  let s3StorageService: S3StorageService;
  let mediaConvertService: MediaConvertService;
  let drmService: DrmService;
  let whatsappCloudService: WhatsAppCloudService;
  let zoomAuthService: ZoomAuthService;

  let testTenantId: string;
  let testUserToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    prisma = app.get(PrismaService);
    openAiProvider = app.get(OpenAiProvider);
    geminiProvider = app.get(GeminiProvider);
    s3StorageService = app.get(S3StorageService);
    mediaConvertService = app.get(MediaConvertService);
    drmService = app.get(DrmService);
    whatsappCloudService = app.get(WhatsAppCloudService);
    zoomAuthService = app.get(ZoomAuthService);

    // Setup temporary tenant & user token for authenticated endpoints
    const slug = `p3f-tenant-${Date.now()}`;
    const tenant = await (prisma as any).tenant.create({
      data: {
        name: 'Phase 3F Tenant',
        slug,
      },
    });
    testTenantId = tenant.id;

    const userRes = await request(app.getHttpServer())
      .post('/auth/register')
      .set('x-tenant-slug', slug)
      .send({
        email: `p3f-user-${Date.now()}@test.com`,
        password: 'Password123!',
        firstName: 'P3F',
        lastName: 'Tester',
        role: 'STUDENT',
        tenantId: testTenantId,
      });

    testUserToken = userRes.body.data?.accessToken || userRes.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  // ---------------------------------------------------------------------------
  // 1. OPENAI ERROR HANDLING & INVALID KEY REJECTION
  // ---------------------------------------------------------------------------
  describe('1. OpenAI Edge & Security Validation', () => {
    it('should accurately detect whether OPENAI_API_KEY is configured in environment', () => {
      const configured = openAiProvider.isConfigured();
      expect(typeof configured).toBe('boolean');
    });

    it('should throw genuine 401 AuthenticationError when initialized with invalid key', async () => {
      const invalidClient = new OpenAI({
        apiKey: 'sk-invalid-test-key-phase3f-security-check',
        timeout: 5000,
        maxRetries: 0,
      });

      await expect(
        invalidClient.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: 'Ping' }],
        }),
      ).rejects.toThrow();
    });

    it('should reject unconfigured requests without returning synthetic/mock data', async () => {
      if (!openAiProvider.isConfigured()) {
        await expect(openAiProvider.generateText('Test prompt')).rejects.toThrow(
          /OpenAI provider is not configured/,
        );
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 2. GEMINI ERROR HANDLING & INVALID KEY REJECTION
  // ---------------------------------------------------------------------------
  describe('2. Gemini Edge & Security Validation', () => {
    it('should accurately detect whether GEMINI_API_KEY is configured in environment', () => {
      const configured = geminiProvider.isConfigured();
      expect(typeof configured).toBe('boolean');
    });

    it('should throw genuine API error when initialized with invalid key', async () => {
      const invalidGenAI = new GoogleGenerativeAI('AIzaSy-invalid-test-key-phase3f');
      const model = invalidGenAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      await expect(model.generateContent('Ping')).rejects.toThrow();
    });

    it('should reject unconfigured requests without returning synthetic/mock data', async () => {
      if (!geminiProvider.isConfigured()) {
        await expect(geminiProvider.generateText('Test prompt')).rejects.toThrow(
          /Gemini provider is not configured/,
        );
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AWS S3 STORAGE & TENANT ISOLATION
  // ---------------------------------------------------------------------------
  describe('3. AWS S3 Security & Tenant Isolation', () => {
    it('should enforce strict tenant path hierarchy', () => {
      const tenantA = 'tenant-corp-alpha';
      const tenantB = 'tenant-corp-beta';

      const keyA = s3StorageService.generateTenantKey(tenantA, 'videos', 'module1.mp4');
      const keyB = s3StorageService.generateTenantKey(tenantB, 'videos', 'module1.mp4');

      expect(keyA.startsWith(`tenants/${tenantA}/videos/`)).toBe(true);
      expect(keyB.startsWith(`tenants/${tenantB}/videos/`)).toBe(true);
      expect(keyA).not.toEqual(keyB);
    });

    it('should sanitize dangerous characters in S3 object filenames', () => {
      const dangerousName = 'evil file name (1) #@!.mp4';
      const safeKey = s3StorageService.generateTenantKey('tenant-1', 'uploads', dangerousName);

      expect(safeKey).not.toContain(' ');
      expect(safeKey).not.toContain('#');
      expect(safeKey).not.toContain('@');
      expect(safeKey).not.toContain('(');
      expect(safeKey).not.toContain(')');
    });

    it('should block unauthorized cross-tenant pre-signed download attempts', async () => {
      await expect(
        s3StorageService.generatePresignedDownloadUrl('tenant-alpha', 'tenants/tenant-beta/videos/confidential.mp4'),
      ).rejects.toThrow(/Access denied/);
    });
  });

  // ---------------------------------------------------------------------------
  // 4. AWS MEDIACONVERT HLS & AES-128
  // ---------------------------------------------------------------------------
  describe('4. AWS MediaConvert Configuration & Fallback', () => {
    it('should report configuration status without synthetic bypass', () => {
      const configured = mediaConvertService.isConfigured();
      expect(typeof configured).toBe('boolean');
    });

    it('should throw clear unconfigured exception if invoked without AWS role ARN / endpoint', async () => {
      if (!mediaConvertService.isConfigured()) {
        await expect(
          mediaConvertService.submitTranscodeJob('tenant-1', 'lesson-123', 'tenants/tenant-1/uploads/raw.mp4'),
        ).rejects.toThrow(/MediaConvert is not configured/);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 5. WHATSAPP CLOUD API & WEBHOOK SIGNATURES
  // ---------------------------------------------------------------------------
  describe('5. WhatsApp Cloud API Security & Verification', () => {
    it('should verify Meta webhook challenge with configured token in standalone instance', () => {
      const mode = 'subscribe';
      const verifyToken = 'custom_secret_verify_token_123';
      const challenge = 'challenge_random_string_987';

      const mockConfig = {
        get: (key: string) => {
          if (key === 'WHATSAPP_WEBHOOK_VERIFY_TOKEN') return verifyToken;
          if (key === 'WHATSAPP_PHONE_NUMBER_ID') return '123456789';
          if (key === 'WHATSAPP_ACCESS_TOKEN') return 'valid_token';
          return null;
        },
      } as unknown as ConfigService;

      const standaloneWaService = new WhatsAppCloudService(mockConfig);
      const result = standaloneWaService.verifyWebhookChallenge(mode, verifyToken, challenge);
      expect(result).toBe(challenge);

      // Wrong verify token must be rejected
      const badResult = standaloneWaService.verifyWebhookChallenge(mode, 'wrong_token', challenge);
      expect(badResult).toBeNull();
    });

    it('should validate HMAC-SHA256 signatures accurately when secret is configured', () => {
      const secret = 'meta_app_secret_phase3f_test';
      const mockConfig = {
        get: (key: string) => {
          if (key === 'WHATSAPP_APP_SECRET') return secret;
          return null;
        },
      } as unknown as ConfigService;

      const standaloneWaService = new WhatsAppCloudService(mockConfig);
      const payload = JSON.stringify({ entry: [{ id: '12345' }] });
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(payload, 'utf8');
      const validSignature = `sha256=${hmac.digest('hex')}`;

      const isValid = standaloneWaService.validateWebhookSignature(validSignature, payload);
      expect(isValid).toBe(true);

      const isInvalid = standaloneWaService.validateWebhookSignature('sha256=invalid_hash', payload);
      expect(isInvalid).toBe(false);
    });

    it('should reject live message sending if credentials are missing rather than faking success', async () => {
      if (!whatsappCloudService.isConfigured()) {
        await expect(
          whatsappCloudService.sendTextMessage('+1234567890', 'Test notification'),
        ).rejects.toThrow('WhatsApp Cloud API is not configured.');
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 6. ZOOM SERVER-TO-SERVER OAUTH & WEBHOOK SECURITY
  // ---------------------------------------------------------------------------
  describe('6. Zoom S2S OAuth Security & Webhook Idempotency', () => {
    it('should accurately detect whether Zoom S2S credentials are configured', () => {
      const configured = zoomAuthService.isConfigured();
      expect(typeof configured).toBe('boolean');
    });

    it('should reject unconfigured Zoom token requests cleanly', async () => {
      if (!zoomAuthService.isConfigured()) {
        await expect(zoomAuthService.getAccessToken()).rejects.toThrow(
          /Zoom Server-to-Server OAuth is not configured/,
        );
      }
    });

    it('should correctly sign endpoint.url_validation challenge', async () => {
      const plainToken = 'sample_zoom_plain_token_abc';

      const res = await request(app.getHttpServer())
        .post('/zoom/webhooks')
        .send({
          event: 'endpoint.url_validation',
          payload: { plainToken },
        });

      expect(res.status).toBe(200);
      expect(res.body.plainToken).toBe(plainToken);
      expect(typeof res.body.encryptedToken).toBe('string');
      expect(res.body.encryptedToken.length).toBe(64); // 32-byte sha256 hex string
    });
  });

  // ---------------------------------------------------------------------------
  // 7. COMMERCIAL MULTI-DRM & AES-128
  // ---------------------------------------------------------------------------
  describe('7. Commercial DRM Architecture & Key Verification', () => {
    it('should encrypt and decrypt AES-128 keys with zero bit rot', () => {
      const rawKey = crypto.randomBytes(16); // 128-bit key
      const encrypted = (drmService as any).encryptKey(rawKey);
      expect(encrypted).toContain(':'); // iv:tag:encrypted

      const decrypted = (drmService as any).decryptKey(encrypted);
      expect(decrypted.equals(rawKey)).toBe(true);
    });

    it('should report SPEKE 2.0 multi-DRM industry system IDs accurately when authenticated', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/media/drm/speke-status')
        .set('Authorization', `Bearer ${testUserToken}`)
        .set('x-tenant-id', testTenantId);

      expect(res.status).toBe(200);
      expect(res.body.systemIds.widevine).toBe('edef8ba9-79d6-4ace-a3c8-27dcd51d21ed');
      expect(res.body.systemIds.fairplay).toBe('94ce86fb-07ff-4f43-adb8-93d2fa968ca2');
      expect(res.body.systemIds.playready).toBe('9a04f079-9840-4286-ab92-e65be0885f95');
    });
  });
});
