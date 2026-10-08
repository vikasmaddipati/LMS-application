export interface AiCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  timeoutMs?: number;
}

export interface AiChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AiCompletionResult {
  text: string;
  tokensUsed: number;
  promptTokens?: number;
  completionTokens?: number;
  model: string;
  provider: 'openai' | 'gemini';
}

export interface IAiProvider {
  readonly providerName: 'openai' | 'gemini';
  isConfigured(): boolean;
  generateText(prompt: string, options?: AiCompletionOptions): Promise<AiCompletionResult>;
  chat(messages: AiChatMessage[], options?: AiCompletionOptions): Promise<AiCompletionResult>;
}
