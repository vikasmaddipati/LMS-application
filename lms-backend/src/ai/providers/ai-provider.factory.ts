import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IAiProvider } from './ai-provider.interface';
import { OpenAiProvider } from './openai.provider';
import { GeminiProvider } from './gemini.provider';

@Injectable()
export class AiProviderFactory {
  private readonly logger = new Logger(AiProviderFactory.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly openAiProvider: OpenAiProvider,
    private readonly geminiProvider: GeminiProvider,
  ) {}

  getProvider(preferred?: 'openai' | 'gemini'): IAiProvider {
    const configuredPreference =
      preferred ||
      (this.configService.get<string>('AI_PROVIDER')?.toLowerCase() as 'openai' | 'gemini') ||
      'openai';

    if (configuredPreference === 'gemini') {
      if (this.geminiProvider.isConfigured()) {
        return this.geminiProvider;
      }
      if (this.openAiProvider.isConfigured()) {
        this.logger.warn('Gemini requested but not configured; falling back to OpenAI');
        return this.openAiProvider;
      }
    } else {
      if (this.openAiProvider.isConfigured()) {
        return this.openAiProvider;
      }
      if (this.geminiProvider.isConfigured()) {
        this.logger.warn('OpenAI requested but not configured; falling back to Gemini');
        return this.geminiProvider;
      }
    }

    // If neither is configured, return the preferred provider which will throw an informative error when called
    return configuredPreference === 'gemini' ? this.geminiProvider : this.openAiProvider;
  }
}
