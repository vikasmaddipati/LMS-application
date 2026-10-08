import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { StudyPlannerService } from './study-planner.service';
import { StudyPlannerController } from './study-planner.controller';
import { PredictionService } from './prediction.service';
import { PredictionController } from './prediction.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ModelRouterService } from './agent/model-router.service';
import { ToolRegistryService } from './agent/tool-registry.service';
import { AiObservabilityService } from './agent/ai-observability.service';
import { CoordinatorAgentService } from './agent/coordinator-agent.service';

import { ConfigModule } from '@nestjs/config';
import { OpenAiProvider } from './providers/openai.provider';
import { GeminiProvider } from './providers/gemini.provider';
import { AiProviderFactory } from './providers/ai-provider.factory';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [AiController, StudyPlannerController, PredictionController],
  providers: [
    OpenAiProvider,
    GeminiProvider,
    AiProviderFactory,
    AiService,
    StudyPlannerService,
    PredictionService,
    ModelRouterService,
    ToolRegistryService,
    AiObservabilityService,
    CoordinatorAgentService,
  ],
  exports: [
    OpenAiProvider,
    GeminiProvider,
    AiProviderFactory,
    AiService,
    StudyPlannerService,
    PredictionService,
    ModelRouterService,
    ToolRegistryService,
    AiObservabilityService,
    CoordinatorAgentService,
  ],
})
export class AiModule {}
