import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AiChatMessage,
  AiCompletionOptions,
  AiCompletionResult,
  IAiProvider,
} from './ai-provider.interface';

@Injectable()
export class GeminiProvider implements IAiProvider {
  readonly providerName = 'gemini' as const;
  private readonly logger = new Logger(GeminiProvider.name);
  private genAI: GoogleGenerativeAI | null = null;
  private defaultModel = 'gemini-1.5-flash';

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey && apiKey.trim().length > 0) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.defaultModel = this.configService.get<string>('GEMINI_MODEL') || 'gemini-1.5-flash';
    }
  }

  isConfigured(): boolean {
    return this.genAI !== null;
  }

  async generateText(prompt: string, options?: AiCompletionOptions): Promise<AiCompletionResult> {
    if (!this.genAI) {
      throw new Error('Gemini provider is not configured. GEMINI_API_KEY is missing or invalid.');
    }

    const modelName = options?.model || this.defaultModel;
    const model = this.genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: options?.systemPrompt,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 1500,
      },
    });

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text() || '';
      const usageMetadata = response.usageMetadata;

      return {
        text,
        tokensUsed: usageMetadata?.totalTokenCount ?? 0,
        promptTokens: usageMetadata?.promptTokenCount,
        completionTokens: usageMetadata?.candidatesTokenCount,
        model: modelName,
        provider: 'gemini',
      };
    } catch (error: any) {
      this.logger.error(`Gemini generateText failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  async chat(messages: AiChatMessage[], options?: AiCompletionOptions): Promise<AiCompletionResult> {
    if (!this.genAI) {
      throw new Error('Gemini provider is not configured. GEMINI_API_KEY is missing or invalid.');
    }

    const modelName = options?.model || this.defaultModel;
    const model = this.genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: options?.systemPrompt,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 1500,
      },
    });

    try {
      // Convert messages to Gemini format (user & model history, last message as prompt)
      const nonSystemMessages = messages.filter((m) => m.role !== 'system');
      const lastMessage = nonSystemMessages[nonSystemMessages.length - 1];
      const history = nonSystemMessages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const chatSession = model.startChat({ history });
      const promptText = lastMessage ? lastMessage.content : '';
      const result = await chatSession.sendMessage(promptText);
      const response = await result.response;
      const text = response.text() || '';
      const usageMetadata = response.usageMetadata;

      return {
        text,
        tokensUsed: usageMetadata?.totalTokenCount ?? 0,
        promptTokens: usageMetadata?.promptTokenCount,
        completionTokens: usageMetadata?.candidatesTokenCount,
        model: modelName,
        provider: 'gemini',
      };
    } catch (error: any) {
      this.logger.error(`Gemini chat failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}
