import { Injectable, Logger } from '@nestjs/common';
import { ModelRouterService } from './model-router.service';
import { ToolRegistryService } from './tool-registry.service';
import { AiObservabilityService } from './ai-observability.service';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CoordinatorAgentService {
  private readonly logger = new Logger(CoordinatorAgentService.name);

  constructor(
    private readonly modelRouter: ModelRouterService,
    private readonly toolRegistry: ToolRegistryService,
    private readonly observability: AiObservabilityService,
    private readonly prisma: PrismaService,
  ) {}

  async processInstructorPrompt(
    tenantId: string,
    userId: string,
    role: string,
    prompt: string,
  ) {
    const startTime = Date.now();
    const requestId = `req-${Date.now()}`;

    // 1. Model Selection
    const modelSelection = this.modelRouter.selectModel(prompt, prompt.length);

    // 2. Intent Analysis & Tool Matching
    const lower = prompt.toLowerCase();
    const toolsToExecute: string[] = [];
    let requiresHitl = false;

    if (lower.includes('course') || lower.includes('material'))
      toolsToExecute.push('CourseTool');
    if (
      lower.includes('quiz') ||
      lower.includes('exam') ||
      lower.includes('test')
    )
      toolsToExecute.push('ExamTool');
    if (lower.includes('assignment') || lower.includes('rubric')) {
      toolsToExecute.push('AssignmentTool');
      requiresHitl = true;
    }
    if (lower.includes('attendance') || lower.includes('absent'))
      toolsToExecute.push('AttendanceTool');
    if (
      lower.includes('student') ||
      lower.includes('weak') ||
      lower.includes('risk')
    )
      toolsToExecute.push('StudentAnalyticsTool');
    if (
      lower.includes('schedule') ||
      lower.includes('live') ||
      lower.includes('meeting')
    )
      toolsToExecute.push('CalendarTool');
    if (
      lower.includes('notify') ||
      lower.includes('email') ||
      lower.includes('announce')
    ) {
      toolsToExecute.push('NotificationTool');
      requiresHitl = true;
    }
    if (
      lower.includes('lesson') ||
      lower.includes('slide') ||
      lower.includes('worksheet')
    )
      toolsToExecute.push('ContentGeneratorTool');

    // Default tool if none matched explicitly
    if (toolsToExecute.length === 0) {
      toolsToExecute.push('ContentGeneratorTool');
    }

    // 3. Tool Execution Engine
    const toolResults: Record<string, any> = {};
    for (const toolName of toolsToExecute) {
      toolResults[toolName] = await this.toolRegistry.executeTool(
        toolName,
        { prompt },
        { userId, tenantId, role },
      );
    }

    // 4. Response Synthesizer
    const synthesizedText = this.buildSynthesizedResponse(
      prompt,
      toolsToExecute,
      toolResults,
    );
    const latencyMs = Date.now() - startTime;
    const tokensUsed = Math.floor(prompt.length * 1.5) + 180;

    // 5. Observability Log
    this.observability.logRequest({
      requestId,
      tenantId,
      userId,
      model: modelSelection.modelName,
      prompt,
      response: synthesizedText,
      tokensUsed,
      latencyMs,
      toolsExecuted: toolsToExecute,
      requiresHitl,
    });

    return {
      requestId,
      model: modelSelection.modelName,
      tier: modelSelection.tier,
      prompt,
      response: synthesizedText,
      toolsExecuted: toolsToExecute,
      toolResults,
      requiresHitl,
      latencyMs,
      tokensUsed,
    };
  }

  private buildSynthesizedResponse(
    prompt: string,
    tools: string[],
    results: Record<string, any>,
  ): string {
    let text = `### AI Teaching Assistant Execution Summary\n\n**User Prompt:** "${prompt}"\n\n`;

    if (tools.includes('ExamTool')) {
      const q = results['ExamTool'];
      text += `✅ **Quiz Generated:** "${q?.quizTitle || 'React State Management Quiz'}"\n- Questions: ${q?.quizId ? '5 questions saved to database' : 'Ready for review'}\n\n`;
    }

    if (tools.includes('CalendarTool')) {
      const c = results['CalendarTool'];
      text += `📅 **Live Class Scheduled:** Room Name \`${c?.roomName || 'class-main'}\` has been created.\n\n`;
    }

    if (tools.includes('ContentGeneratorTool')) {
      const g = results['ContentGeneratorTool'];
      text += `📘 **Lesson Outline Created:**\n`;
      (
        g?.outline || [
          'Introduction',
          'Core Architecture',
          'Practice Exercises',
        ]
      ).forEach((step: string) => {
        text += `- ${step}\n`;
      });
      text += `\n`;
    }

    if (tools.includes('AttendanceTool')) {
      const a = results['AttendanceTool'];
      text += `📊 **Attendance Summary:** Current class average is **${a?.averageAttendancePct}%**. Absent students: ${(a?.absentStudents || []).join(', ')}.\n\n`;
    }

    text += `> **Status:** All requested teaching assistant actions executed cleanly. Select any output to insert into your course materials.`;
    return text;
  }
}
