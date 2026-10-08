// @ts-nocheck
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/prisma/prisma.service';

export interface FrameAnalysisResult {
  status: 'CLEARED' | 'WARNING' | 'TERMINATE';
  violationType?: 'FACE_MISSING' | 'MULTIPLE_FACES' | 'GAZE_OFF_SCREEN';
  currentViolations: number;
}

@Injectable()
export class AiProctoringService {
  constructor(private readonly prisma: PrismaService) {}

  async analyzeFrameBuffer(
    attemptId: string,
    imageBuffer: Buffer,
  ): Promise<FrameAnalysisResult> {
    // Simulated Vision AI model detection output
    const facesDetected = 1; // Replace with ONNX / Vision API model inference
    const gazeYawAngle = 0; // Replace with head pose estimation model

    let violation:
      'FACE_MISSING' | 'MULTIPLE_FACES' | 'GAZE_OFF_SCREEN' | null = null;

    if (facesDetected === 0) violation = 'FACE_MISSING';
    else if (facesDetected > 1) violation = 'MULTIPLE_FACES';
    else if (Math.abs(gazeYawAngle) > 30) violation = 'GAZE_OFF_SCREEN';

    if (!violation) {
      return { status: 'CLEARED', currentViolations: 0 };
    }

    // Record exam violation in database
    const attempt = await this.prisma.examAttempt.update({
      where: { id: attemptId },
      data: {
        violationCount: { increment: 1 },
      },
    });

    const maxViolations = 3;
    const status =
      attempt.violationCount >= maxViolations ? 'TERMINATE' : 'WARNING';

    return {
      status,
      violationType: violation,
      currentViolations: attempt.violationCount,
    };
  }
}
