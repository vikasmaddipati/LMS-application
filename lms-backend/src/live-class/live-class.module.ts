import { Module } from '@nestjs/common';
import { LiveClassController } from './live-class.controller';
import { LiveClassService } from './live-class.service';
import { WebinarSimulationService } from './webinar-simulation.service';

@Module({
  controllers: [LiveClassController],
  providers: [LiveClassService, WebinarSimulationService],
})
export class LiveClassModule {}
