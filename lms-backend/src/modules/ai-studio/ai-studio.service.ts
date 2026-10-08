import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AIStudioService {
  private openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  async generateLessonPlan(topic: string, targetGrade: string) {
    const prompt = `Create a structured enterprise-grade lesson plan and slide outline for topic: "${topic}" targeted at grade level "${targetGrade}". Include learning objectives, key concepts, interactive quiz questions, and slide contents in valid JSON format.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  async generateQuizFromContent(
    textContext: string,
    questionCount: number = 5,
  ) {
    const prompt = `Generate ${questionCount} multiple-choice questions with 4 options, the correct answer index, and a detailed explanation based on the following text: \n\n${textContext}`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }
}
