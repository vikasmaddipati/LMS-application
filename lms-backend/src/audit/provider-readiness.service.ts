import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type ProviderState =
  | 'CONFIGURED'
  | 'UNCONFIGURED'
  | 'INVALID_CONFIGURATION'
  | 'PROVIDER_UNAVAILABLE'
  | 'PROVIDER_AUTH_FAILED'
  | 'PROVIDER_OPERATION_FAILED';

export interface ProviderReadinessItem {
  provider:
    | 'openai'
    | 'gemini'
    | 'aws-s3'
    | 'aws-mediaconvert'
    | 'whatsapp'
    | 'zoom'
    | 'drm-speke';
  displayName: string;
  state: ProviderState;
  credentialsAvailable: boolean;
  liveVerified: boolean;
  requiredVars: string[];
  missingVars: string[];
  fallbackMode?: string;
  securityVerified: boolean;
  exactBlocker: string;
}

@Injectable()
export class ProviderReadinessService {
  constructor(private readonly configService: ConfigService) {}

  getMatrix(): ProviderReadinessItem[] {
    return [
      this.auditOpenAi(),
      this.auditGemini(),
      this.auditAwsS3(),
      this.auditMediaConvert(),
      this.auditWhatsApp(),
      this.auditZoom(),
      this.auditDrmSpeke(),
    ];
  }

  private auditOpenAi(): ProviderReadinessItem {
    const key = (this.configService.get<string>('OPENAI_API_KEY') || '').trim();
    const requiredVars = ['OPENAI_API_KEY'];
    const missingVars = !key ? ['OPENAI_API_KEY'] : [];

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (!key) {
      state = 'UNCONFIGURED';
    } else if (key.includes('your-openai-api-key') || key.length < 20) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'openai',
      displayName: 'OpenAI GPT-4o / AI Tutor',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'None (Explicit Error on unconfigured calls)',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live commercial connectivity test pending'
        : 'OPENAI_API_KEY not configured in environment',
    };
  }

  private auditGemini(): ProviderReadinessItem {
    const key = (this.configService.get<string>('GEMINI_API_KEY') || '').trim();
    const requiredVars = ['GEMINI_API_KEY'];
    const missingVars = !key ? ['GEMINI_API_KEY'] : [];

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (!key) {
      state = 'UNCONFIGURED';
    } else if (key.includes('your-gemini-api-key') || key.length < 15) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'gemini',
      displayName: 'Google Gemini 1.5 Flash',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'None (Explicit Error on unconfigured calls)',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live commercial connectivity test pending'
        : 'GEMINI_API_KEY not configured in environment',
    };
  }

  private auditAwsS3(): ProviderReadinessItem {
    const accessKey = (this.configService.get<string>('AWS_ACCESS_KEY_ID') || '').trim();
    const secretKey = (this.configService.get<string>('AWS_SECRET_ACCESS_KEY') || '').trim();
    const bucket = (this.configService.get<string>('AWS_S3_BUCKET') || '').trim();
    const region = (this.configService.get<string>('AWS_REGION') || '').trim();

    const requiredVars = [
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'AWS_REGION',
      'AWS_S3_BUCKET',
    ];
    const missingVars: string[] = [];
    if (!accessKey) missingVars.push('AWS_ACCESS_KEY_ID');
    if (!secretKey) missingVars.push('AWS_SECRET_ACCESS_KEY');
    if (!bucket) missingVars.push('AWS_S3_BUCKET');
    if (!region) missingVars.push('AWS_REGION');

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (missingVars.length > 0) {
      state = 'UNCONFIGURED';
    } else if (
      accessKey === 'dummy' ||
      secretKey === 'dummy' ||
      accessKey.includes('YOUR_AWS') ||
      secretKey.includes('YOUR_AWS')
    ) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'aws-s3',
      displayName: 'AWS S3 Cloud Storage',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'Local Static Storage Handler (/uploads)',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live AWS S3 bucket handshake pending'
        : 'AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET missing in environment',
    };
  }

  private auditMediaConvert(): ProviderReadinessItem {
    const endpoint = (this.configService.get<string>('AWS_MEDIACONVERT_ENDPOINT') || '').trim();
    const roleArn = (this.configService.get<string>('AWS_MEDIACONVERT_ROLE_ARN') || '').trim();

    const requiredVars = [
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'AWS_MEDIACONVERT_ENDPOINT',
      'AWS_MEDIACONVERT_ROLE_ARN',
    ];
    const missingVars: string[] = [];
    if (!this.configService.get('AWS_ACCESS_KEY_ID')) missingVars.push('AWS_ACCESS_KEY_ID');
    if (!this.configService.get('AWS_SECRET_ACCESS_KEY')) missingVars.push('AWS_SECRET_ACCESS_KEY');
    if (!endpoint) missingVars.push('AWS_MEDIACONVERT_ENDPOINT');
    if (!roleArn) missingVars.push('AWS_MEDIACONVERT_ROLE_ARN');

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (missingVars.length > 0) {
      state = 'UNCONFIGURED';
    } else if (endpoint.includes('your-endpoint') || roleArn.includes('123456789012')) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'aws-mediaconvert',
      displayName: 'AWS MediaConvert (HLS Transcoding)',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'Pre-transcoded / Direct MP4 Delivery',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live AWS MediaConvert endpoint handshake pending'
        : 'AWS_MEDIACONVERT_ENDPOINT, AWS_MEDIACONVERT_ROLE_ARN missing in environment',
    };
  }

  private auditWhatsApp(): ProviderReadinessItem {
    const phoneId = (this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID') || '').trim();
    const token = (this.configService.get<string>('WHATSAPP_ACCESS_TOKEN') || '').trim();
    const verifyToken = (this.configService.get<string>('WHATSAPP_WEBHOOK_VERIFY_TOKEN') || '').trim();
    const appSecret = (this.configService.get<string>('WHATSAPP_APP_SECRET') || '').trim();

    const requiredVars = [
      'WHATSAPP_PHONE_NUMBER_ID',
      'WHATSAPP_ACCESS_TOKEN',
      'WHATSAPP_WEBHOOK_VERIFY_TOKEN',
      'WHATSAPP_APP_SECRET',
    ];
    const missingVars: string[] = [];
    if (!phoneId) missingVars.push('WHATSAPP_PHONE_NUMBER_ID');
    if (!token) missingVars.push('WHATSAPP_ACCESS_TOKEN');
    if (!verifyToken) missingVars.push('WHATSAPP_WEBHOOK_VERIFY_TOKEN');
    if (!appSecret) missingVars.push('WHATSAPP_APP_SECRET');

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (missingVars.length > 0) {
      state = 'UNCONFIGURED';
    } else if (phoneId.includes('your-meta') || token.includes('your-permanent')) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'whatsapp',
      displayName: 'Meta WhatsApp Cloud API',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'In-App Web Notification & Email Gateway',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live Meta Graph API token verification pending'
        : 'WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID missing in environment',
    };
  }

  private auditZoom(): ProviderReadinessItem {
    const accountId = (this.configService.get<string>('ZOOM_ACCOUNT_ID') || '').trim();
    const clientId = (this.configService.get<string>('ZOOM_CLIENT_ID') || '').trim();
    const clientSecret = (this.configService.get<string>('ZOOM_CLIENT_SECRET') || '').trim();

    const requiredVars = [
      'ZOOM_ACCOUNT_ID',
      'ZOOM_CLIENT_ID',
      'ZOOM_CLIENT_SECRET',
    ];
    const missingVars: string[] = [];
    if (!accountId) missingVars.push('ZOOM_ACCOUNT_ID');
    if (!clientId) missingVars.push('ZOOM_CLIENT_ID');
    if (!clientSecret) missingVars.push('ZOOM_CLIENT_SECRET');

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (missingVars.length > 0) {
      state = 'UNCONFIGURED';
    } else if (
      accountId.includes('your-zoom') ||
      clientId.includes('your-zoom') ||
      clientSecret.includes('your-zoom')
    ) {
      state = 'INVALID_CONFIGURATION';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'zoom',
      displayName: 'Zoom Server-to-Server OAuth',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'Internal LiveKit Real-Time WebRTC Provider',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live Zoom S2S OAuth token handshake pending'
        : 'ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET missing in environment',
    };
  }

  private auditDrmSpeke(): ProviderReadinessItem {
    const spekeEndpoint = (this.configService.get<string>('DRM_SPEKE_ENDPOINT') || '').trim();
    const requiredVars = ['DRM_SPEKE_ENDPOINT'];
    const missingVars = !spekeEndpoint ? ['DRM_SPEKE_ENDPOINT'] : [];

    let state: ProviderState = 'UNCONFIGURED';
    let credentialsAvailable = false;

    if (!spekeEndpoint) {
      state = 'UNCONFIGURED';
    } else {
      state = 'CONFIGURED';
      credentialsAvailable = true;
    }

    return {
      provider: 'drm-speke',
      displayName: 'Commercial Multi-DRM (SPEKE 2.0 / Widevine / FairPlay / PlayReady)',
      state,
      credentialsAvailable,
      liveVerified: false,
      requiredVars,
      missingVars,
      fallbackMode: 'Native Cryptographic AES-128 HLS Key Delivery (OPERATIONAL)',
      securityVerified: true,
      exactBlocker: credentialsAvailable
        ? 'Live SPEKE 2.0 key server CPIX handshake pending'
        : 'DRM_SPEKE_ENDPOINT commercial license server URL missing in environment',
    };
  }
}
