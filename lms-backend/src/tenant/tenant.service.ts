import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { WhiteLabelDto } from './dto/whitelabel.dto';

@Injectable()
export class TenantService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrg(dto: CreateTenantDto) {
    if (dto.customDomain) {
      const exists = await this.prisma.tenant.findUnique({
        where: { customDomain: dto.customDomain }
      });
      if (exists) {
        throw new ConflictException('Custom domain already in use by another tenant.');
      }
    }

    if (dto.slug) {
      const exists = await this.prisma.tenant.findUnique({
        where: { slug: dto.slug }
      });
      if (exists) {
        throw new ConflictException('Slug already in use by another tenant.');
      }
    }

    return this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        customDomain: dto.customDomain,
        settings: dto.settings || { theme: 'light', isPremium: false },
      }
    });
  }

  async findAllOrgs(query: { page?: number, limit?: number, search?: string, status?: string }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.search) {
      where.name = { contains: query.search };
    }

    // Determine if we need to filter out suspended
    if (query.status === 'suspended') {
      where.settings = { path: '$.isSuspended', equals: true };
    }

    const [tenants, total] = await Promise.all([
      this.prisma.tenant.findMany({
        where,
        skip,
        take: limit,
        include: {
          _count: {
            select: { users: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.tenant.count({ where })
    ]);

    return {
      data: tenants.map(t => ({
        ...t,
        userCount: t._count.users
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOrgById(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        _count: {
          select: { users: true, courses: true }
        }
      }
    });
    
    if (!tenant) throw new NotFoundException('Tenant not found');

    return {
      ...tenant,
      userCount: tenant._count.users,
      courseCount: tenant._count.courses
    };
  }

  async updateOrg(tenantId: string, dto: UpdateTenantDto) {
    if (dto.customDomain) {
      const exists = await this.prisma.tenant.findUnique({
        where: { customDomain: dto.customDomain }
      });
      if (exists && exists.id !== tenantId) {
        throw new ConflictException('Custom domain already in use by another tenant.');
      }
    }

    if (dto.slug) {
      const exists = await this.prisma.tenant.findUnique({
        where: { slug: dto.slug }
      });
      if (exists && exists.id !== tenantId) {
        throw new ConflictException('Slug already in use by another tenant.');
      }
    }

    const current = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!current) throw new NotFoundException('Tenant not found');

    const updatedSettings = dto.settings ? { ...(current.settings as object), ...dto.settings } : current.settings;

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: {
        name: dto.name,
        slug: dto.slug,
        customDomain: dto.customDomain,
        settings: updatedSettings
      }
    });
  }

  async suspendOrg(tenantId: string) {
    const current = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!current) throw new NotFoundException('Tenant not found');
    
    const settings: any = current.settings || {};
    settings.isSuspended = true;

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { settings }
    });
  }

  async activateOrg(tenantId: string) {
    const current = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!current) throw new NotFoundException('Tenant not found');

    const settings: any = current.settings || {};
    settings.isSuspended = false;

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { settings }
    });
  }

  async deleteOrg(tenantId: string) {
    const current = await this.prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!current) throw new NotFoundException('Tenant not found');

    const settings: any = current.settings || {};
    settings.deletedAt = new Date().toISOString();

    return this.prisma.tenant.update({
      where: { id: tenantId },
      data: { settings }
    });
  }

  async getOrgStats(tenantId: string) {
    const userCount = await this.prisma.user.count({ where: { tenantId } });
    const courseCount = await this.prisma.course.count({ where: { tenantId } });
    const activeUsers = await this.prisma.user.count({
      where: { tenantId, isSuspended: false, deletedAt: null }
    });

    // Dummy revenue
    const revenue = await this.prisma.order.aggregate({
      where: { tenantId, status: 'COMPLETED' },
      _sum: { netAmount: true }
    });

    return {
      userCount,
      courseCount,
      activeUsers,
      revenue: revenue._sum.netAmount || 0
    };
  }

  async getSystemStats() {
    const totalTenants = await this.prisma.tenant.count();
    const totalUsers = await this.prisma.user.count();
    const totalCourses = await this.prisma.course.count();

    const revenue = await this.prisma.order.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { netAmount: true }
    });

    return {
      totalTenants,
      totalUsers,
      totalCourses,
      totalRevenue: revenue._sum.netAmount || 0
    };
  }

  async getWhiteLabel(tenantId: string) {
    const config = await this.prisma.tenantWhiteLabelConfig.findUnique({
      where: { tenantId }
    });

    if (!config) {
      return this.prisma.tenantWhiteLabelConfig.create({
        data: {
          tenantId,
          logoUrl: 'https://via.placeholder.com/150x50?text=Your+Logo',
          faviconUrl: 'https://via.placeholder.com/32x32?text=ICO',
          primaryHex: '#1E88E5',
          secondaryHex: '#FFC107',
          emailSenderName: 'LMS Admin'
        }
      });
    }

    return config;
  }

  async updateWhiteLabel(tenantId: string, dto: WhiteLabelDto) {
    if (dto.customDomain) {
      const exists = await this.prisma.tenantWhiteLabelConfig.findUnique({
        where: { customDomain: dto.customDomain }
      });
      if (exists && exists.tenantId !== tenantId) {
        throw new ConflictException('Custom domain already in use in whitelabel config.');
      }
      
      // Update tenant domain as well
      await this.prisma.tenant.update({
        where: { id: tenantId },
        data: { customDomain: dto.customDomain }
      });
    }

    return this.prisma.tenantWhiteLabelConfig.upsert({
      where: { tenantId },
      update: {
        logoUrl: dto.logoUrl,
        faviconUrl: dto.faviconUrl,
        primaryHex: dto.primaryHex,
        secondaryHex: dto.secondaryHex,
        customCss: dto.customCss,
        emailSenderName: dto.emailSenderName,
        smtpHost: dto.smtpHost,
        smtpPort: dto.smtpPort,
        smtpUser: dto.smtpUser,
        smtpPass: dto.smtpPass,
        customDomain: dto.customDomain
      },
      create: {
        tenantId,
        logoUrl: dto.logoUrl || 'https://via.placeholder.com/150x50?text=Your+Logo',
        faviconUrl: dto.faviconUrl || 'https://via.placeholder.com/32x32?text=ICO',
        primaryHex: dto.primaryHex || '#1E88E5',
        secondaryHex: dto.secondaryHex || '#FFC107',
        customCss: dto.customCss,
        emailSenderName: dto.emailSenderName || 'LMS Admin',
        smtpHost: dto.smtpHost,
        smtpPort: dto.smtpPort,
        smtpUser: dto.smtpUser,
        smtpPass: dto.smtpPass,
        customDomain: dto.customDomain
      }
    });
  }
}
