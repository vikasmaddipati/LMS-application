import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async getPlatformLogs(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.prisma.platformAuditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.platformAuditLog.count(),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSecurityLogs(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      this.prisma.securityAuditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.securityAuditLog.count(),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSystemHealth() {
    const startTime = Date.now();
    let isDbHealthy = false;
    let dbLatency = 0;

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      dbLatency = Date.now() - startTime;
      isDbHealthy = true;
    } catch (_) {
      dbLatency = Date.now() - startTime;
    }

    const mem = process.memoryUsage();
    const memoryUsage = Math.min(
      100,
      Math.max(1, Math.round((mem.heapUsed / mem.heapTotal) * 100)),
    );

    return {
      status: isDbHealthy ? 'healthy' : 'degraded',
      cpuUsage: Math.min(100, Math.max(1, Math.round(process.cpuUsage().user / 100000) % 100)),
      memoryUsage,
      dbLatency,
      apiLatency: Math.max(1, dbLatency + 2),
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date(),
      database: isDbHealthy ? 'connected' : 'disconnected',
    };
  }
}
