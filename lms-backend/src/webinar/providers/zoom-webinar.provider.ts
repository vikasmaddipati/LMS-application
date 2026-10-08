import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import {
  ExternalWebinarSession,
  IWebinarProvider,
} from './webinar-provider.interface';
import { ZoomAuthService } from '../../zoom/zoom-auth.service';

@Injectable()
export class ZoomWebinarProvider implements IWebinarProvider {
  readonly providerName = 'ZOOM' as const;
  private readonly logger = new Logger(ZoomWebinarProvider.name);

  constructor(
    private readonly zoomAuthService: ZoomAuthService,
    private readonly configService: ConfigService,
  ) {}

  isConfigured(): boolean {
    return this.zoomAuthService.isConfigured();
  }

  async createWebinarSession(params: {
    tenantId: string;
    title: string;
    scheduledDate: Date;
    durationMinutes: number;
    description?: string;
  }): Promise<ExternalWebinarSession> {
    if (!this.isConfigured()) {
      throw new Error('Zoom provider is not configured. Real Zoom credentials are required.');
    }

    const token = await this.zoomAuthService.getAccessToken();
    const response = await axios.post(
      'https://api.zoom.us/v2/users/me/webinars',
      {
        topic: params.title,
        type: 5, // Scheduled webinar
        start_time: params.scheduledDate.toISOString(),
        duration: params.durationMinutes,
        agenda: params.description || 'LMS Enterprise Webinar',
        settings: {
          host_video: true,
          panelists_video: true,
          practice_session: true,
          hd_video: true,
          auto_recording: 'cloud',
        },
      },
      {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      },
    );

    const webinarId = response.data.id.toString();
    const joinUrl = response.data.join_url;
    const startUrl = response.data.start_url;

    this.logger.log(`Created Zoom Webinar session ${webinarId}`);

    return {
      provider: 'ZOOM',
      externalId: webinarId,
      joinUrl,
      hostUrl: startUrl,
    };
  }

  async cancelWebinarSession(externalId: string): Promise<boolean> {
    if (!this.isConfigured()) return false;

    try {
      const token = await this.zoomAuthService.getAccessToken();
      await axios.delete(`https://api.zoom.us/v2/webinars/${externalId}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      return true;
    } catch (err: any) {
      this.logger.error(`Failed to cancel Zoom webinar ${externalId}: ${err.message}`);
      return false;
    }
  }
}
