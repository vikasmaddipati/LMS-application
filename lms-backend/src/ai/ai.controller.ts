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
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { CoordinatorAgentService } from './agent/coordinator-agent.service';
import { AiObservabilityService } from './agent/ai-observability.service';

@ApiTags('AI Tutor Engine')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly coordinatorAgent: CoordinatorAgentService,
    private readonly observability: AiObservabilityService,
  ) {}

  @Post('session')
  @ApiOperation({ summary: 'Start a new AI Tutor session' })
  async startSession(
    @Request() req: any,
    @Body('contextId') contextId?: string,
  ) {
    return this.aiService.startSession(
      req.user.tenantId,
      req.user.sub,
      contextId,
    );
  }

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send user prompt to AI Chat Tutor' })
  async chat(
    @Request() req: any,
    @Body('sessionId') sessionId: string,
    @Body('message') message: string,
    @Body('language') language?: string,
    @Body('level') level?: string,
  ) {
    return this.aiService.chat(
      sessionId,
      req.user.sub,
      message,
      language,
      level,
    );
  }

  @Get('history/:sessionId')
  @ApiOperation({ summary: 'Get session prompt history' })
  async getHistory(@Request() req: any, @Param('sessionId') sessionId: string) {
    return this.aiService.getSessionHistory(sessionId, req.user.sub);
  }

  @Post('doubt')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Solve student doubt with multi-level explanations',
  })
  async solveDoubt(
    @Request() req: any,
    @Body('doubt') doubt: string,
    @Body('level') level?: string,
    @Body('language') language?: string,
  ) {
    return this.aiService.solveDoubt(
      req.user.tenantId,
      req.user.sub,
      doubt,
      level,
      language,
    );
  }

  @Post('business-coach')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ask the AI Business Coach (Baadabusiness)' })
  async askBusinessCoach(
    @Request() req: any,
    @Body('query') query: string,
    @Body('language') language?: string,
  ) {
    return this.aiService.askBusinessCoach(
      req.user.tenantId,
      req.user.sub,
      query,
      language,
    );
  }

  @Post('marketing-content')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate Marketing Content (Baadabusiness)' })
  async generateMarketingContent(
    @Request() req: any,
    @Body('toolType') toolType: string,
    @Body('context') context: any,
  ) {
    return this.aiService.generateMarketingContent(
      req.user.tenantId,
      req.user.sub,
      toolType,
      context,
    );
  }

  @Post('quiz/generate')
  @ApiOperation({ summary: 'Generate AI quiz from topic or lesson' })
  async generateQuiz(
    @Request() req: any,
    @Body('title') title: string,
    @Body('difficulty') difficulty?: string,
    @Body('count') count?: number,
  ) {
    return this.aiService.generateQuiz(
      req.user.tenantId,
      req.user.sub,
      title,
      difficulty,
      count,
    );
  }

  @Post('video/summarize')
  @ApiOperation({
    summary: 'Summarize video lecture into key concepts and FAQs',
  })
  async summarizeVideo(
    @Request() req: any,
    @Body('videoTitle') videoTitle: string,
    @Body('transcript') transcript?: string,
  ) {
    return this.aiService.summarizeVideo(
      req.user.tenantId,
      req.user.sub,
      videoTitle,
      transcript,
    );
  }

  @Post('revision-notes')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate one-page exam revision notes' })
  async generateRevisionNotes(
    @Request() req: any,
    @Body('subject') subject: string,
  ) {
    return this.aiService.generateRevisionNotes(
      req.user.tenantId,
      req.user.sub,
      subject,
    );
  }

  @Post('flashcards')
  @ApiOperation({ summary: 'Generate AI flashcards' })
  async generateFlashcards(
    @Request() req: any,
    @Body('subject') subject: string,
  ) {
    return this.aiService.generateFlashcards(
      req.user.tenantId,
      req.user.sub,
      subject,
    );
  }

  @Get('recommendations')
  @ApiOperation({ summary: 'Get personalized AI learning recommendations' })
  async getRecommendations(@Request() req: any) {
    return this.aiService.getRecommendations(req.user.tenantId, req.user.sub);
  }

  @Post('voice')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Process voice tutor audio query' })
  async processVoice(
    @Request() req: any,
    @Body('voicePrompt') voicePrompt: string,
  ) {
    return this.aiService.processVoiceTutor(
      req.user.tenantId,
      req.user.sub,
      voicePrompt,
    );
  }

  @Post('lesson-plan')
  @ApiOperation({ summary: 'AI Lesson Plan Generator for Teachers' })
  async generateLessonPlan(
    @Request() req: any,
    @Body('subject') subject: string,
    @Body('topic') topic: string,
  ) {
    return this.aiService.generateLessonPlan(
      req.user.tenantId,
      req.user.sub,
      subject,
      topic,
    );
  }

  @Post('worksheet')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'AI Worksheet & Question Generator' })
  async generateWorksheet(
    @Request() req: any,
    @Body('subject') subject: string,
    @Body('topic') topic: string,
  ) {
    return this.aiService.generateWorksheet(req.user.tenantId, subject, topic);
  }

  // ─── INSTRUCTOR AGENT MULTI-STEP REASONING & OBSERVABILITY ───────────────────

  @Post('agent/chat')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Instructor AI Agent chat with tool execution' })
  async agentChat(@Request() req: any, @Body('prompt') prompt: string) {
    return this.coordinatorAgent.processInstructorPrompt(
      req.user.tenantId,
      req.user.sub,
      req.user.role,
      prompt || 'Help me prepare for tomorrow class',
    );
  }

  @Post('agent/command')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Execute Command Palette (Ctrl+K) quick AI action' })
  async agentCommand(
    @Request() req: any,
    @Body('command') command: string,
    @Body('params') params?: any,
  ) {
    return this.coordinatorAgent.processInstructorPrompt(
      req.user.tenantId,
      req.user.sub,
      req.user.role,
      command,
    );
  }

  @Get('agent/analytics')
  @ApiOperation({
    summary: 'Get AI request observability metrics, token usage & latency',
  })
  async getAgentAnalytics(@Request() req: any) {
    return this.observability.getAnalytics(req.user.tenantId);
  }
}
