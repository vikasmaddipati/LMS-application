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
import { ProctoringService } from './proctoring.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('AI Proctoring & Anti-Cheating Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('proctoring')
export class ProctoringController {
  constructor(private readonly proctoringService: ProctoringService) {}

  @Post('violation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Log AI proctoring violation (tab switch, face loss, phone detected)',
  })
  async logViolation(
    @Request() req: any,
    @Body('submissionId') submissionId: string,
    @Body('violationType') violationType: string,
    @Body('severity') severity: string,
  ) {
    return this.proctoringService.logViolation(
      req.user.sub,
      submissionId || null,
      violationType || 'TAB_SWITCH',
      severity || 'HIGH',
    );
  }

  @Get('violations')
  @ApiOperation({ summary: 'Get candidate proctoring violation history' })
  async getViolations(@Request() req: any) {
    return this.proctoringService.getViolations(req.user.sub);
  }

  @Get('all-violations')
  @ApiOperation({ summary: 'Get all candidate proctoring violations for instructor console' })
  async getAllViolations() {
    return this.proctoringService.getAllViolations();
  }
}
