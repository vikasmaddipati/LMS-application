import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
// In a real application, you would import OpenAI or Google Generative AI SDK here
// import { OpenAI } from 'openai';

@Injectable()
export class AiService {
  // private openai: OpenAI;

  constructor(private readonly prisma: PrismaService) {
    // this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  /**
   * Starts a new AI Tutor Chat Session for a specific context (e.g. course or lesson)
   */
  async startSession(tenantId: string, userId: string, contextId?: string) {
    return this.prisma.aITutorSession.create({
      data: {
        tenantId,
        userId,
        contextId,
      },
    });
  }

  /**
   * Handles user input, retrieves RAG context from MySQL, and generates AI response
   */
  async chat(sessionId: string, userId: string, userMessage: string) {
    // 1. Verify Session Ownership
    const session = await this.prisma.aITutorSession.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.userId !== userId) {
      throw new NotFoundException('AI Tutor session not found or unauthorized.');
    }

    // 2. Save User Prompt to History
    await this.prisma.aIPromptHistory.create({
      data: {
        sessionId,
        role: 'user',
        content: userMessage,
      },
    });

    // 3. MySQL Local RAG Retrieval (Fallback Strategy for NO-PGVECTOR constraint)
    // Here we would perform a MySQL Full-Text Search against course material
    // `SELECT * FROM course_materials WHERE MATCH(content) AGAINST(:userMessage IN NATURAL LANGUAGE MODE)`
    const retrievedContext = await this.mockMysqlTextSearch(userMessage, session.contextId || undefined);

    // 4. Build Context-Aware Prompt for LLM
    const systemPrompt = `You are an expert AI tutor. Use the following course context to answer the student's question accurately. 
    Context: ${retrievedContext}`;

    // 5. Generate Response (Mocked for Phase 4 Baseline)
    const aiResponseContent = await this.generateMockAiResponse(systemPrompt, userMessage);

    // 6. Save AI Response to History
    const aiMessage = await this.prisma.aIPromptHistory.create({
      data: {
        sessionId,
        role: 'assistant',
        content: aiResponseContent,
        tokensUsed: 150, // Mock token count
      },
    });

    return {
      message: aiMessage.content,
      tokensUsed: aiMessage.tokensUsed,
    };
  }

  /**
   * Retrieves previous chat history for UI rendering
   */
  async getSessionHistory(sessionId: string, userId: string) {
    const session = await this.prisma.aITutorSession.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.userId !== userId) {
      throw new NotFoundException('Session not found.');
    }

    return this.prisma.aIPromptHistory.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
  }

  // --- Mock Helpers for MySQL RAG Fallback ---

  private async mockMysqlTextSearch(query: string, contextId?: string): Promise<string> {
    // Simulating a fast MySQL Full-Text search query result
    return 'The Software Architecture pattern we use is a Modular Monolith inside NestJS, utilizing Prisma with MySQL. Redis is prohibited.';
  }

  private async generateMockAiResponse(systemPrompt: string, userMessage: string): Promise<string> {
    // Simulating LLM Latency
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(`Based on your course materials, the architecture avoids Redis and relies exclusively on MySQL for state persistence to adhere to constraints. You asked: "${userMessage}". Let me know if you need deeper clarification!`);
      }, 800);
    });
  }
}
