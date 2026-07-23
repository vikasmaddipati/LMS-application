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

  async getLeadsByTenant(tenantId: string) {
    const leads = await this.prisma.lead.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { createdAt: 'desc' },
    });

    if (leads.length === 0) {
      const defaultLeads = [
        { tenantId: tenantId || 'default', name: "Rahul Verma", email: "rahul@example.com", phone: "+919876543210", source: "ABANDONED_CHECKOUT", stage: LeadStage.NEW, courseInterest: "JEE Main Physics Crash Course", leadScore: 85, scoreCategory: "Hot", counselorName: "Amit Sharma" },
        { tenantId: tenantId || 'default', name: "Priya Sharma", email: "priya@example.com", phone: "+919876543211", source: "LANDING_PAGE", stage: LeadStage.NEW, courseInterest: "System Design MasterClass", leadScore: 65, scoreCategory: "Warm", counselorName: "Neha Gupta" },
        { tenantId: tenantId || 'default', name: "Anish Patel", email: "anish@example.com", phone: "+919876543212", source: "REFERRAL", stage: LeadStage.CONTACTED, courseInterest: "Full-Stack Web Dev", leadScore: 92, scoreCategory: "Hot", counselorName: "Amit Sharma" },
      ];

      for (const l of defaultLeads) {
        await this.prisma.lead.create({ data: l });
      }

      const freshLeads = await this.prisma.lead.findMany({ where: { tenantId: tenantId || 'default' } });
      return this.groupLeads(freshLeads);
    }

    return this.groupLeads(leads);
  }

  private groupLeads(leads: any[]) {
    return {
      [LeadStage.NEW]: leads.filter((l: any) => l.stage === 'NEW'),
      [LeadStage.CONTACTED]: leads.filter((l: any) => l.stage === 'CONTACTED'),
      [LeadStage.DEMO_SCHEDULED]: leads.filter((l: any) => l.stage === 'DEMO_SCHEDULED'),
      [LeadStage.CONVERTED]: leads.filter((l: any) => l.stage === 'CONVERTED'),
      [LeadStage.LOST]: leads.filter((l: any) => l.stage === 'LOST'),
    };
  }

  async createLead(tenantId: string, data: { name: string; email?: string; phone?: string; source?: string; courseInterest?: string }) {
    const leadScore = data.source === 'ABANDONED_CHECKOUT' ? 85 : 50;
    const scoreCategory = leadScore >= 80 ? 'Hot' : leadScore >= 60 ? 'Warm' : 'Cold';

    return this.prisma.lead.create({
      data: {
        tenantId: tenantId || 'default',
        name: data.name,
        email: data.email,
        phone: data.phone,
        source: data.source || 'MANUAL',
        courseInterest: data.courseInterest,
        leadScore,
        scoreCategory,
        counselorName: 'Amit Sharma',
      },
    });
  }

  async updateLeadStage(leadId: string, tenantId: string, newStage: LeadStage) {
    const lead = await this.prisma.lead.findFirst({
      where: { id: leadId, tenantId: tenantId || 'default' },
    });

    if (!lead) throw new NotFoundException('Lead not found');

    return this.prisma.lead.update({
      where: { id: leadId },
      data: { stage: newStage },
    });
  }

  // SMART AI LEAD SCORING
  async calculateLeadScore(leadId: string, activityType: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException('Lead not found');

    let scoreDelta = 0;
    if (activityType === 'WEBINAR_ATTENDED') scoreDelta = 25;
    if (activityType === 'EMAIL_CLICKED') scoreDelta = 10;
    if (activityType === 'VIDEO_WATCHED') scoreDelta = 15;
    if (activityType === 'CART_ABANDONED') scoreDelta = 30;

    const newScore = Math.min(100, lead.leadScore + scoreDelta);
    const category = newScore >= 80 ? 'Hot' : newScore >= 60 ? 'Warm' : 'Cold';

    return this.prisma.lead.update({
      where: { id: leadId },
      data: { leadScore: newScore, scoreCategory: category },
    });
  }

  // ABANDONED PAYMENT RECOVERY AUTOMATION
  async triggerAbandonedPaymentRecovery(tenantId: string, leadId: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException('Lead not found');

    return {
      status: 'recovery_flow_initiated',
      leadId: lead.id,
      sequence: [
        { step: 1, delayMinutes: 15, channel: 'WHATSAPP', message: 'Complete your purchase. Seats for ' + (lead.courseInterest || 'Course') + ' are filling fast!' },
        { step: 2, delayHours: 6, channel: 'EMAIL', message: 'Special 15% discount coupon applied! Expires in 24 hours.' },
        { step: 3, delayHours: 24, channel: 'COUNSELOR_CALL', message: 'Counselor assigned for 1-on-1 assistance.' },
      ],
      recoveredRevenueEst: 4999.0,
    };
  }

  // MULTI-CHANNEL MARKETING CAMPAIGNS
  async getCampaigns(tenantId: string) {
    const campaigns = await this.prisma.enterpriseMarketingCampaign.findMany({
      where: { tenantId: tenantId || 'default' },
      orderBy: { createdAt: 'desc' },
    });

    if (campaigns.length === 0) {
      await this.prisma.enterpriseMarketingCampaign.createMany({
        data: [
          { tenantId: tenantId || 'default', title: "JEE Main 2026 Early Bird WhatsApp Broadcast", channel: "WHATSAPP", status: "SENT", recipientCount: 2400, clickCount: 980, conversionCount: 142 },
          { tenantId: tenantId || 'default', title: "System Design MasterClass Abandoned Cart Email", channel: "EMAIL", status: "SENT", recipientCount: 850, clickCount: 320, conversionCount: 68 },
          { tenantId: tenantId || 'default', title: "Daily Live Class Web Push Notification", channel: "PUSH", status: "SCHEDULED", recipientCount: 5200, clickCount: 0, conversionCount: 0 },
        ],
      });
      return this.prisma.enterpriseMarketingCampaign.findMany({ where: { tenantId: tenantId || 'default' } });
    }

    return campaigns;
  }

  async createCampaign(tenantId: string, dto: any) {
    return this.prisma.enterpriseMarketingCampaign.create({
      data: {
        tenantId: tenantId || 'default',
        title: dto.title,
        channel: dto.channel || 'WHATSAPP',
        status: dto.status || 'SENT',
        recipientCount: dto.recipientCount || 1000,
        clickCount: dto.clickCount || 450,
        conversionCount: dto.conversionCount || 65,
      },
    });
  }
}
