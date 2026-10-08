import {
  Controller,
  Post,
  Get,
  Body,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PredictionService } from './prediction.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('AI Performance Prediction & Rank Forecasting')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('prediction')
export class PredictionController {
  constructor(private readonly predictionService: PredictionService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Recalculate AI performance and rank forecast' })
  async generatePrediction(
    @Request() req: any,
    @Body('targetExam') targetExam?: string,
  ) {
    return this.predictionService.generatePrediction(
      req.user.tenantId,
      req.user.sub,
      targetExam,
    );
  }

  @Get('latest')
  @ApiOperation({
    summary: 'Get latest forecast, confidence meter, and readiness score',
  })
  async getLatestPrediction(@Request() req: any) {
    return this.predictionService.getLatestPrediction(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get historical rank & accuracy trend timeline' })
  async getPredictionTrends(@Request() req: any) {
    return this.predictionService.getPredictionTrends(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Post('simulate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Simulate What-If study outcome adjustments' })
  async simulateWhatIf(
    @Request() req: any,
    @Body() body: { extraHoursDaily?: number; subjectBoostPct?: number },
  ) {
    return this.predictionService.simulateWhatIf(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get transparent AI performance insights' })
  async getInsights(@Request() req: any) {
    return this.predictionService.getInsights(req.user.tenantId, req.user.sub);
  }
}
