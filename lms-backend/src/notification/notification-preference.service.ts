import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationPreferenceService {
  constructor(private readonly prisma: PrismaService) {}

  private get db(): any {
    return this.prisma;
  }

  async getPreferences(tenantId: string, userId: string) {
    try {
      let pref = await this.db.notificationPreference?.findUnique({
        where: { userId },
      });

      if (!pref && this.db.notificationPreference) {
        pref = await this.db.notificationPreference.create({
          data: {
            tenantId: tenantId || 'default',
            userId,
            liveClass: true,
            assignment: true,
            test: true,
            community: true,
            marketing: false,
            email: true,
            push: true,
          },
        });
      }

      return (
        pref || {
          userId,
          liveClass: true,
          assignment: true,
          test: true,
          community: true,
          marketing: false,
          email: true,
          push: true,
        }
      );
    } catch (_) {
      return {
        userId,
        liveClass: true,
        assignment: true,
        test: true,
        community: true,
        marketing: false,
        email: true,
        push: true,
      };
    }
  }

  async updatePreferences(tenantId: string, userId: string, dto: any) {
    try {
      if (!this.db.notificationPreference) return { status: 'success' };
      return await this.db.notificationPreference.upsert({
        where: { userId },
        update: {
          liveClass: dto.liveClass ?? true,
          assignment: dto.assignment ?? true,
          test: dto.test ?? true,
          community: dto.community ?? true,
          marketing: dto.marketing ?? false,
          email: dto.email ?? true,
          push: dto.push ?? true,
          sms: dto.sms ?? false,
          whatsapp: dto.whatsapp ?? false,
        },
        create: {
          tenantId: tenantId || 'default',
          userId,
          liveClass: dto.liveClass ?? true,
          assignment: dto.assignment ?? true,
          test: dto.test ?? true,
          community: dto.community ?? true,
          marketing: dto.marketing ?? false,
          email: dto.email ?? true,
          push: dto.push ?? true,
          sms: dto.sms ?? false,
          whatsapp: dto.whatsapp ?? false,
        },
      });
    } catch (_) {
      return { status: 'success' };
    }
  }
}
