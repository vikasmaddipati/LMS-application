import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Tracks student progress based on WebSocket/REST heartbeats every 30 seconds.
   * Prevents students from simply dragging the video slider to 100%.
   */
  async updateProgress(
    tenantId: string,
    userId: string,
    courseId: string,
    secondsWatched: number,
  ) {
    if (secondsWatched < 0 || secondsWatched > 60) {
      throw new BadRequestException('Heartbeat payload anomaly detected.');
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) return null;

    // In a real system, you'd calculate this against the total course duration
    // For this boilerplate, we'll increment the percentage mathematically safely
    const newProgress = Math.min(Number(enrollment.progressPct) + 0.1, 100.0);

    return this.prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { progressPct: newProgress },
    });
  }
}
