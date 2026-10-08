import { Injectable, Logger } from '@nestjs/common';

export enum ModelTier {
  FAST = 'FAST', // e.g. gpt-4o-mini / Haiku / Llama-3-8B
  REASONING = 'REASONING', // e.g. gpt-4o / Claude 3.5 Sonnet / DeepSeek-R1
  VISION = 'VISION', // e.g. gpt-4o / Gemini 1.5 Pro
  LONG_CONTEXT = 'LONG_CONTEXT', // e.g. Gemini 1.5 Pro / Claude 3.5
}

@Injectable()
export class ModelRouterService {
  private readonly logger = new Logger(ModelRouterService.name);

  selectModel(
    taskType: string,
    inputLength: number = 0,
  ): { tier: ModelTier; modelName: string; estimatedCostPer1k: number } {
    const task = taskType.toLowerCase();

    if (
      task.includes('vision') ||
      task.includes('diagram') ||
      task.includes('image')
    ) {
      return {
        tier: ModelTier.VISION,
        modelName: 'gpt-4o-vision',
        estimatedCostPer1k: 0.005,
      };
    }

    if (
      inputLength > 100000 ||
      task.includes('pdf') ||
      task.includes('rag_document')
    ) {
      return {
        tier: ModelTier.LONG_CONTEXT,
        modelName: 'claude-3-5-sonnet',
        estimatedCostPer1k: 0.003,
      };
    }

    if (
      task.includes('plan') ||
      task.includes('reason') ||
      task.includes('rubric') ||
      task.includes('multi_step')
    ) {
      return {
        tier: ModelTier.REASONING,
        modelName: 'gpt-4o',
        estimatedCostPer1k: 0.0025,
      };
    }

    return {
      tier: ModelTier.FAST,
      modelName: 'gpt-4o-mini',
      estimatedCostPer1k: 0.00015,
    };
  }
}
