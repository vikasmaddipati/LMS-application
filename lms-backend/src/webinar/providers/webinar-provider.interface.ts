export interface ExternalWebinarSession {
  provider: 'INTERNAL' | 'ZOOM' | 'ZOHO';
  externalId: string;
  joinUrl: string;
  hostUrl?: string;
  passcode?: string;
}

export interface IWebinarProvider {
  readonly providerName: 'INTERNAL' | 'ZOOM' | 'ZOHO';
  isConfigured(): boolean;
  createWebinarSession(params: {
    tenantId: string;
    title: string;
    scheduledDate: Date;
    durationMinutes: number;
    description?: string;
  }): Promise<ExternalWebinarSession>;
  cancelWebinarSession(externalId: string): Promise<boolean>;
}
