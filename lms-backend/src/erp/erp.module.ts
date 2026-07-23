import { Module } from '@nestjs/common';
import { HostelController } from './hostel.controller';
import { HostelService } from './hostel.service';
import { TransportController } from './transport.controller';
import { TransportService } from './transport.service';
import { ErpController } from './erp.controller';
import { ErpService } from './erp.service';

@Module({
  controllers: [HostelController, TransportController, ErpController],
  providers: [HostelService, TransportService, ErpService],
})
export class ErpModule {}
