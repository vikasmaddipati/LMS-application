import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProctoringService {
  private readonly logger = new Logger(ProctoringService.name);

  constructor(private readonly prisma: PrismaService) {}

  async logViolation(
    userId: string,
    submissionId: string | null,
    violationType: string,
    severity: string = 'HIGH',
  ) {
    const violation = await this.prisma.proctoringViolationLog.create({
      data: {
        userId,
        submissionId: submissionId || null,
        violationType: violationType || 'TAB_SWITCH',
        severity,
        snapshotUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      },
    });

    // Count user violations
    const count = await this.prisma.proctoringViolationLog.count({
      where: { userId },
    });

    this.logger.warn(
      `Proctoring violation logged for user ${userId}: ${violationType} (Total: ${count})`,
    );

    const isTerminated = count >= 3;

    return {
      status: 'logged',
      violationId: violation.id,
      violationType,
      totalViolations: count,
      maxAllowed: 3,
      isTerminated,
      message: isTerminated
        ? 'MAX SECURITY VIOLATIONS EXCEEDED. EXAM TERMINATED.'
        : `Warning ${count}/3 logged.`,
    };
  }

  async getViolations(userId: string) {
    return this.prisma.proctoringViolationLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllViolations() {
    return this.prisma.proctoringViolationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
