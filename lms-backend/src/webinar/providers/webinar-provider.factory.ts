import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IWebinarProvider } from './webinar-provider.interface';
import { InternalWebinarProvider } from './internal-webinar.provider';
import { ZoomWebinarProvider } from './zoom-webinar.provider';

@Injectable()
export class WebinarProviderFactory {
  private readonly logger = new Logger(WebinarProviderFactory.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly internalProvider: InternalWebinarProvider,
    private readonly zoomProvider: ZoomWebinarProvider,
  ) {}

  getProvider(preference?: 'INTERNAL' | 'ZOOM'): IWebinarProvider {
    const configuredPref =
      preference ||
      (this.configService.get<string>('DEFAULT_WEBINAR_PROVIDER')?.toUpperCase() as 'INTERNAL' | 'ZOOM') ||
      'INTERNAL';

    if (configuredPref === 'ZOOM') {
      if (this.zoomProvider.isConfigured()) {
        return this.zoomProvider;
      }
      this.logger.warn('Zoom webinar provider requested but unconfigured; using Internal LiveKit provider');
      return this.internalProvider;
    }

    return this.internalProvider;
  }
}
