import { Module } from '@nestjs/common';
import { CrmService } from './crm.service';
import { MarketingService } from './marketing.service';
import { CrmController } from './crm.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CrmController],
  providers: [CrmService, MarketingService],
  exports: [CrmService, MarketingService],
})
export class CrmModule {}
