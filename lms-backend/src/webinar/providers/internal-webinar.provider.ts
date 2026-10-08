import { Injectable, Logger } from '@nestjs/common';
import {
  ExternalWebinarSession,
  IWebinarProvider,
} from './webinar-provider.interface';

@Injectable()
export class InternalWebinarProvider implements IWebinarProvider {
  readonly providerName = 'INTERNAL' as const;
  private readonly logger = new Logger(InternalWebinarProvider.name);

  isConfigured(): boolean {
    return true; // Always available natively inside LMS Enterprise
  }

  async createWebinarSession(params: {
    tenantId: string;
    title: string;
    scheduledDate: Date;
    durationMinutes: number;
    description?: string;
  }): Promise<ExternalWebinarSession> {
    const roomId = `internal-room-${Date.now().toString(36)}`;
    return {
      provider: 'INTERNAL',
      externalId: roomId,
      joinUrl: `/webinar/room/${roomId}`,
      hostUrl: `/webinar/room/${roomId}?role=host`,
    };
  }

  async cancelWebinarSession(externalId: string): Promise<boolean> {
    this.logger.log(`Internal webinar room ${externalId} closed.`);
    return true;
  }
}
