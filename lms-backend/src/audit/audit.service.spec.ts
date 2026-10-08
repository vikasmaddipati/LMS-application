import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from './audit.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuditService', () => {
  let service: AuditService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: PrismaService,
          useValue: {
            platformAuditLog: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
            securityAuditLog: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
            $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
          },
        },
      ],
    }).compile();

    service = module.get<AuditService>(AuditService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPlatformLogs', () => {
    it('should return paginated platform logs', async () => {
      const mockLogs = [{ id: '1', action: 'CREATE' }];
      jest
        .spyOn(prisma.platformAuditLog, 'findMany')
        .mockResolvedValue(mockLogs as any);
      jest.spyOn(prisma.platformAuditLog, 'count').mockResolvedValue(1);

      const result = await service.getPlatformLogs(1, 20);

      expect(result).toEqual({
        data: mockLogs,
        meta: {
          total: 1,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      });
      expect(prisma.platformAuditLog.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('getSecurityLogs', () => {
    it('should return paginated security logs with user include', async () => {
      const mockLogs = [
        { id: '1', action: 'LOGIN_SUCCESS', user: { id: 'u1' } },
      ];
      jest
        .spyOn(prisma.securityAuditLog, 'findMany')
        .mockResolvedValue(mockLogs as any);
      jest.spyOn(prisma.securityAuditLog, 'count').mockResolvedValue(1);

      const result = await service.getSecurityLogs(2, 10);

      expect(result).toEqual({
        data: mockLogs,
        meta: {
          total: 1,
          page: 2,
          limit: 10,
          totalPages: 1,
        },
      });
      expect(prisma.securityAuditLog.findMany).toHaveBeenCalledWith({
        skip: 10,
        take: 10,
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
      });
    });
  });

  describe('getSystemHealth', () => {
    it('should return valid health metrics', async () => {
      const result = await service.getSystemHealth();

      expect(result.status).toBe('healthy');
      expect(result.cpuUsage).toBeGreaterThanOrEqual(1);
      expect(result.cpuUsage).toBeLessThanOrEqual(100);
      expect(result.memoryUsage).toBeGreaterThanOrEqual(1);
      expect(result.memoryUsage).toBeLessThanOrEqual(100);
      expect(result.dbLatency).toBeGreaterThanOrEqual(0);
      expect(result.apiLatency).toBeGreaterThanOrEqual(0);
      expect(result.uptimeSeconds).toBeGreaterThan(0);
      expect(result.timestamp).toBeInstanceOf(Date);
    });
  });
});
