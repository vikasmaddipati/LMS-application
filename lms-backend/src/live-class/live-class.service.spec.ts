import { Test, TestingModule } from '@nestjs/testing';
import { LiveClassService } from './live-class.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventBusService } from '../common/events/event-bus.service';

describe('LiveClassService', () => {
  let service: LiveClassService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LiveClassService,
        { provide: PrismaService, useValue: {} },
        { provide: EventBusService, useValue: { publish: () => {} } },
      ],
    }).compile();

    service = module.get<LiveClassService>(LiveClassService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
