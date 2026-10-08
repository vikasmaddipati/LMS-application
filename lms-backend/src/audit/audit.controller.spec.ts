import { Test, TestingModule } from '@nestjs/testing';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import { ProviderReadinessService } from './provider-readiness.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

describe('AuditController', () => {
  let controller: AuditController;
  let service: AuditService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuditController],
      providers: [
        {
          provide: AuditService,
          useValue: {
            getPlatformLogs: jest.fn(),
            getSecurityLogs: jest.fn(),
            getSystemHealth: jest.fn(),
          },
        },
        {
          provide: ProviderReadinessService,
          useValue: {
            getAuditSummary: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuditController>(AuditController);
    service = module.get<AuditService>(AuditService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getPlatformLogs', () => {
    it('should parse query parameters and call service', async () => {
      jest
        .spyOn(service, 'getPlatformLogs')
        .mockResolvedValue({ data: [], meta: {} } as any);

      await controller.getPlatformLogs('2', '15');

      expect(service.getPlatformLogs).toHaveBeenCalledWith(2, 15);
    });

    it('should use default pagination when query is missing', async () => {
      jest
        .spyOn(service, 'getPlatformLogs')
        .mockResolvedValue({ data: [], meta: {} } as any);

      await controller.getPlatformLogs(undefined as unknown as string, undefined as unknown as string);

      expect(service.getPlatformLogs).toHaveBeenCalledWith(1, 20);
    });
  });

  describe('getSecurityLogs', () => {
    it('should parse query parameters and call service', async () => {
      jest
        .spyOn(service, 'getSecurityLogs')
        .mockResolvedValue({ data: [], meta: {} } as any);

      await controller.getSecurityLogs('3', '50');

      expect(service.getSecurityLogs).toHaveBeenCalledWith(3, 50);
    });
  });

  describe('getSystemHealth', () => {
    it('should call service for health data', async () => {
      jest
        .spyOn(service, 'getSystemHealth')
        .mockResolvedValue({ status: 'healthy' } as any);

      const result = await controller.getSystemHealth();

      expect(service.getSystemHealth).toHaveBeenCalled();
      expect(result).toEqual({ status: 'healthy' });
    });
  });
});
