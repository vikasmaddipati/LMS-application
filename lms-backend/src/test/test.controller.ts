import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TestService } from './test.service';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Testing & Proctoring')
@Controller('api/v1/tests')
export class TestController {
  constructor(private readonly testService: TestService) {}

  @Post(':testId/submit-answer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Save an answer instantly to Redis (Crash Recovery).',
  })
  async submitAnswer(
    @Param('testId') testId: string,
    @Body()
    payload: {
      tenantId: string;
      userId: string;
      questionId: string;
      answer: string;
    },
  ) {
    return this.testService.saveAnswerState(
      payload.tenantId,
      testId,
      payload.userId,
      payload.questionId,
      payload.answer,
    );
  }

  @Post(':testId/proctoring/webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Webhook for 1-FPS AI Proctoring anomalies.' })
  async logProctoringAnomaly(
    @Param('testId') testId: string,
    @Body()
    payload: {
      tenantId: string;
      userId: string;
      anomalyType: string;
      confidence: number;
    },
  ) {
    return this.testService.flagAnomaly(
      payload.tenantId,
      testId,
      payload.userId,
      payload.anomalyType,
      payload.confidence,
    );
  }
}
