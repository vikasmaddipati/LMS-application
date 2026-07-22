import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { InvoiceWorker } from './workers/invoice.worker';

@Module({
  controllers: [PaymentController],
  providers: [PaymentService, InvoiceWorker],
})
export class PaymentModule {}
