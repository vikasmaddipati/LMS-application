import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  AiChatMessage,
  AiCompletionOptions,
  AiCompletionResult,
  IAiProvider,
} from './ai-provider.interface';

@Injectable()
export class OpenAiProvider implements IAiProvider {
  readonly providerName = 'openai' as const;
  private readonly logger = new Logger(OpenAiProvider.name);
  private client: OpenAI | null = null;
  private defaultModel = 'gpt-4o-mini';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey && apiKey.trim().length > 0) {
      this.client = new OpenAI({
        apiKey,
        timeout: 30000,
        maxRetries: 2,
      });
      this.defaultModel = this.configService.get<string>('OPENAI_MODEL') || 'gpt-4o-mini';
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async generateText(prompt: string, options?: AiCompletionOptions): Promise<AiCompletionResult> {
    return this.chat(
      [
        ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
        { role: 'user' as const, content: prompt },
      ],
      options,
    );
  }

  async chat(messages: AiChatMessage[], options?: AiCompletionOptions): Promise<AiCompletionResult> {
    if (!this.client) {
      throw new Error('OpenAI provider is not configured. OPENAI_API_KEY is missing or invalid.');
    }

    const model = options?.model || this.defaultModel;
    const formattedMessages: OpenAI.Chat.ChatCompletionMessageParam[] = messages.map((m) => {
      if (m.role === 'system') return { role: 'system', content: m.content };
      if (m.role === 'assistant') return { role: 'assistant', content: m.content };
      return { role: 'user', content: m.content };
    });

    try {
      const response = await this.client.chat.completions.create(
        {
          model,
          messages: formattedMessages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1500,
        },
        {
          timeout: options?.timeoutMs ?? 30000,
        },
      );

      const choice = response.choices[0];
      const text = choice?.message?.content || '';
      const usage = response.usage;

      return {
        text,
        tokensUsed: usage?.total_tokens ?? 0,
        promptTokens: usage?.prompt_tokens,
        completionTokens: usage?.completion_tokens,
        model: response.model || model,
        provider: 'openai',
      };
    } catch (error: any) {
      this.logger.error(`OpenAI chat completion failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}
