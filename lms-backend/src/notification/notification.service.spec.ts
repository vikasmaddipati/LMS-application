import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from './notification.service';
import { PrismaService } from '../prisma/prisma.service';
import { LiveClassBroadcastGateway } from '../live-class/live-class-broadcast.gateway';
import { EventBusService } from '../common/events/event-bus.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        { provide: PrismaService, useValue: {} },
        { provide: LiveClassBroadcastGateway, useValue: {} },
        {
          provide: EventBusService,
          useValue: { ofType: () => ({ subscribe: () => {} }) },
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
