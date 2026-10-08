import { Module } from '@nestjs/common';
import { AuditController } from './audit.controller';
import { AuditService } from './audit.service';
import { PrismaModule } from '../prisma/prisma.module';

import { ProviderReadinessService } from './provider-readiness.service';

@Module({
  imports: [PrismaModule],
  controllers: [AuditController],
  providers: [AuditService, ProviderReadinessService],
  exports: [AuditService, ProviderReadinessService],
})
export class AuditModule {}
