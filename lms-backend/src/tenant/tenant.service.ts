import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * SuperAdmin action: Provision a new Tenant Workspace.
   */
  async createTenant(dto: CreateTenantDto) {
    // Ensure custom domain is unique if provided
    if (dto.customDomain) {
      const exists = await this.prisma.tenant.findUnique({
        where: { customDomain: dto.customDomain }
      });
      if (exists) {
        throw new ConflictException('Custom domain already in use by another tenant.');
      }
    }

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.name,
        customDomain: dto.customDomain,
        settings: {
          theme: 'light',
          primaryColor: '#0055ff',
          isPremium: false,
        }
      }
    });

    return tenant;
  }

  /**
   * Fetches tenant details. Useful for dynamic white-labeling on the Flutter app.
   */
  async getTenantByDomain(domain: string) {
    return this.prisma.tenant.findUnique({
      where: { customDomain: domain },
      select: { id: true, name: true, settings: true } // Exclude sensitive info
    });
  }
}
