import { Module } from '@nestjs/common';
import {
  PaymentController,
  ApiVersionPaymentController,
} from './payment.controller';
import { PaymentService } from './payment.service';
import { PrismaModule } from '../prisma/prisma.module';
import { EventBusService } from '../common/events/event-bus.service';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentController, ApiVersionPaymentController],
  providers: [PaymentService, EventBusService],
  exports: [PaymentService],
})
export class PaymentModule {}
