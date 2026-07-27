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

@Module({
  imports: [PrismaModule],
  controllers: [AiController, StudyPlannerController, PredictionController],
  providers: [
    AiService,
    StudyPlannerService,
    PredictionService,
    ModelRouterService,
    ToolRegistryService,
    AiObservabilityService,
    CoordinatorAgentService,
  ],
  exports: [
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
