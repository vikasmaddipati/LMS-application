import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { QuestionBankService } from './question-bank.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise Question Bank & AI Adaptive Practice')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('question-bank')
export class QuestionBankController {
  constructor(private readonly questionBankService: QuestionBankService) {}

  @Get()
  @ApiOperation({
    summary: 'Get question bank repository with search & filters',
  })
  async getQuestions(@Request() req: any, @Query() query: any) {
    return this.questionBankService.getQuestions(req.user.tenantId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Add new question with Bloom metadata & LaTeX' })
  async createQuestion(@Request() req: any, @Body() body: any) {
    return this.questionBankService.createQuestion(req.user.tenantId, body);
  }

  @Get('adaptive-practice')
  @ApiOperation({
    summary: 'AI Adaptive Practice Set based on student weak areas',
  })
  async getAdaptivePracticeSet(
    @Request() req: any,
    @Query('subject') subject: string,
  ) {
    return this.questionBankService.getAdaptivePracticeSet(
      req.user.sub,
      subject,
    );
  }
}
