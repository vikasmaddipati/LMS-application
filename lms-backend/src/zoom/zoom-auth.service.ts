import {
  Injectable,
  Logger,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class ZoomAuthService {
  private readonly logger = new Logger(ZoomAuthService.name);
  private cachedToken: string | null = null;
  private tokenExpiresAt: number = 0;

  private clientId: string;
  private clientSecret: string;
  private accountId: string;

  constructor(private readonly configService: ConfigService) {
    this.clientId = this.configService.get<string>('ZOOM_CLIENT_ID') || '';
    this.clientSecret = this.configService.get<string>('ZOOM_CLIENT_SECRET') || '';
    this.accountId = this.configService.get<string>('ZOOM_ACCOUNT_ID') || '';
  }

  isConfigured(): boolean {
    return Boolean(
      this.clientId &&
        this.clientSecret &&
        this.accountId &&
        !this.clientId.includes('PLACEHOLDER') &&
        !this.clientSecret.includes('PLACEHOLDER') &&
        !this.accountId.includes('PLACEHOLDER'),
    );
  }

  async getAccessToken(): Promise<string> {
    if (!this.isConfigured()) {
      throw new UnauthorizedException(
        'Zoom Server-to-Server OAuth is not configured. ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET, and ZOOM_ACCOUNT_ID are required.',
      );
    }

    const now = Date.now();
    // Return cached token if valid for at least 5 more minutes
    if (this.cachedToken && now < this.tokenExpiresAt - 300000) {
      return this.cachedToken;
    }

    try {
      const authHeader = Buffer.from(
        `${this.clientId}:${this.clientSecret}`,
      ).toString('base64');

      const response = await axios.post(
        'https://zoom.us/oauth/token',
        new URLSearchParams({
          grant_type: 'account_credentials',
          account_id: this.accountId,
        }).toString(),
        {
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 10000,
        },
      );

      const { access_token, expires_in } = response.data;
      this.cachedToken = access_token;
      this.tokenExpiresAt = now + (expires_in || 3600) * 1000;
      this.logger.log('Successfully acquired Zoom OAuth Server-to-Server access token');
      return access_token;
    } catch (error: any) {
      this.logger.error(`Zoom OAuth S2S token acquisition failed: ${error.message}`, error.stack);
      throw new InternalServerErrorException(
        `Failed to authenticate with Zoom Server-to-Server OAuth: ${error.message}`,
      );
    }
  }

  async testConnection(): Promise<{
    success: boolean;
    message: string;
    accountId?: string;
  }> {
    if (!this.isConfigured()) {
      return {
        success: false,
        message: 'Zoom S2S credentials are not configured.',
      };
    }

    try {
      const token = await this.getAccessToken();
      const res = await axios.get('https://api.zoom.us/v2/users/me', {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      return {
        success: true,
        message: 'Successfully authenticated with Zoom REST API!',
        accountId: res.data?.account_id || this.accountId,
      };
    } catch (error: any) {
      return {
        success: false,
        message: `Zoom REST API connection check failed: ${error.message}`,
        accountId: this.accountId,
      };
    }
  }
}
