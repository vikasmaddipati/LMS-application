import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export enum LeadStage {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  DEMO_SCHEDULED = 'DEMO_SCHEDULED',
  CONVERTED = 'CONVERTED',
  LOST = 'LOST',
}

@Injectable()
export class CrmService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retrieves all leads for an institute's Kanban board
   */
  async getLeadsByTenant(tenantId: string) {
    const leads = await this.prisma.lead.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    // Group leads by stage for Kanban UI efficiency
    return {
      [LeadStage.NEW]: leads.filter((l: any) => l.stage === 'NEW'),
      [LeadStage.CONTACTED]: leads.filter((l: any) => l.stage === 'CONTACTED'),
      [LeadStage.DEMO_SCHEDULED]: leads.filter((l: any) => l.stage === 'DEMO_SCHEDULED'),
      [LeadStage.CONVERTED]: leads.filter((l: any) => l.stage === 'CONVERTED'),
      [LeadStage.LOST]: leads.filter((l: any) => l.stage === 'LOST'),
    };
  }

  /**
   * Create a new lead (e.g., from a Landing Page or Abandoned Cart)
   */
  async createLead(tenantId: string, data: { name: string; email?: string; phone?: string; source?: string; courseInterest?: string }) {
    return this.prisma.lead.create({
      data: {
        tenantId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        source: data.source || 'MANUAL',
        courseInterest: data.courseInterest,
      },
    });
  }

  /**
   * Updates a lead's stage when dragged on the Kanban board
   */
  async updateLeadStage(leadId: string, tenantId: string, newStage: LeadStage) {
    const lead = await this.prisma.lead.findFirst({
      where: { id: leadId, tenantId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found or does not belong to this institute');
    }

    return this.prisma.lead.update({
      where: { id: leadId },
      data: { stage: newStage },
    });
  }
}
