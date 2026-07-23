import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ErpService {
  private readonly logger = new Logger(ErpService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getAllInvoices() {
    // Returns the invoices from the database
    return this.prisma.invoice.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { id: true, name: true } },
      },
    });
  }

  async createBillingTier(data: any) {
    this.logger.log(`Creating billing tier: ${data.name}`);
    // In a real application, you might have a SubscriptionTier model in the schema.
    // For now, we mock the creation for the Super Admin portal.
    return {
      id: 'tier_' + Date.now(),
      name: data.name,
      price: data.price,
      createdAt: new Date(),
    };
  }
}
