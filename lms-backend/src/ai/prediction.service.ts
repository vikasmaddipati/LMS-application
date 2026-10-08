import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PredictionService {
  constructor(private readonly prisma: PrismaService) {}

  async generatePrediction(
    tenantId: string,
    userId: string,
    targetExam: string = 'JEE Main',
  ) {
    const subjectBreakdown = [
      {
        subject: 'Mathematics',
        currentLevel: 88,
        predictedScore: 82,
        confidence: 86,
        status: 'Strong',
      },
      {
        subject: 'Physics',
        currentLevel: 74,
        predictedScore: 71,
        confidence: 82,
        status: 'Improving',
      },
      {
        subject: 'Chemistry',
        currentLevel: 62,
        predictedScore: 68,
        confidence: 79,
        status: 'Needs Revision',
      },
    ];

    const prediction = await this.prisma.aIPrediction.create({
      data: {
        tenantId,
        userId,
        targetExam,
        expectedScore: 224.0,
        maxScore: 300.0,
        expectedPercentile: 97.42,
        expectedRank: 18240,
        confidencePct: 84,
        readinessScore: 82,
        riskLevel: 'Low',
        improvementTrend: '+9%',
        subjectBreakdown,
      },
    });

    return prediction;
  }

  async getLatestPrediction(tenantId: string, userId: string) {
    let prediction = await this.prisma.aIPrediction.findFirst({
      where: { tenantId, userId },
      orderBy: { createdAt: 'desc' },
    });

    if (!prediction) {
      prediction = await this.generatePrediction(tenantId, userId, 'JEE Main');
    }

    return {
      ...prediction,
      admissionProbabilities: {
        iitAdmissionPct: 71,
        nitAdmissionPct: 93,
        topCollegePct: 96,
      },
    };
  }

  async getPredictionTrends(tenantId: string, userId: string) {
    return [
      { month: 'Jan', expectedRank: 32000, accuracyPct: 78 },
      { month: 'Feb', expectedRank: 28500, accuracyPct: 81 },
      { month: 'Mar', expectedRank: 24100, accuracyPct: 83 },
      { month: 'Apr', expectedRank: 18240, accuracyPct: 84 },
    ];
  }

  async simulateWhatIf(
    tenantId: string,
    userId: string,
    dto: { extraHoursDaily?: number; subjectBoostPct?: number },
  ) {
    const extraHours = dto.extraHoursDaily || 2;
    const boostPct = dto.subjectBoostPct || 10;

    const current = await this.getLatestPrediction(tenantId, userId);
    const simulatedRank = Math.max(
      1200,
      current.expectedRank - extraHours * 2400 - boostPct * 150,
    );
    const simulatedScore = Math.min(
      current.maxScore,
      current.expectedScore + extraHours * 8 + boostPct * 1.5,
    );
    const simulatedPercentile = Math.min(
      99.9,
      current.expectedPercentile + extraHours * 0.4,
    );

    return {
      simulationInputs: {
        extraHoursDaily: extraHours,
        subjectBoostPct: boostPct,
      },
      simulatedResult: {
        expectedRank: Math.round(simulatedRank),
        expectedScore: Math.round(simulatedScore),
        expectedPercentile: Number(simulatedPercentile.toFixed(2)),
        confidencePct: current.confidencePct + 2,
        admissionProbabilities: {
          iitAdmissionPct: Math.min(
            98,
            current.admissionProbabilities.iitAdmissionPct + 14,
          ),
          nitAdmissionPct: 99,
        },
      },
    };
  }

  async getInsights(tenantId: string, userId: string) {
    return [
      {
        id: 1,
        type: 'STRENGTH',
        title: 'Mathematics Mastery',
        desc: 'You are stronger in Mathematics than 86% of students preparing for JEE Main.',
      },
      {
        id: 2,
        type: 'IMPROVEMENT',
        title: 'Physics Accuracy Growing',
        desc: 'Physics test accuracy has improved by 14% over the last month.',
      },
      {
        id: 3,
        type: 'ALERT',
        title: 'Chemistry Revision Required',
        desc: 'Organic Chemistry requires immediate revision to maintain expected percentile above 97%.',
      },
    ];
  }
}
