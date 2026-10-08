import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ResourcesService {
  private readonly logger = new Logger(ResourcesService.name);

  constructor(private readonly prisma: PrismaService) {}

  private get db(): any {
    return this.prisma;
  }

  async getToolkits(tenantId: string, category?: string) {
    if (!this.db.resourceToolkit) return [];
    const where: any = { tenantId: tenantId || 'default' };
    if (category) {
      where.category = category;
    }
    return this.db.resourceToolkit.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getToolkitCategories(tenantId: string) {
    if (!this.db.resourceToolkit) return [];
    const resources = await this.db.resourceToolkit.findMany({
      where: { tenantId: tenantId || 'default' },
      select: { category: true },
      distinct: ['category'],
    });
    return resources.map((r: any) => r.category);
  }

  async incrementDownload(id: string) {
    if (!this.db.resourceToolkit) return null;
    return this.db.resourceToolkit.update({
      where: { id },
      data: { downloads: { increment: 1 } },
    });
  }

  async createToolkit(
    tenantId: string,
    data: {
      title: string;
      description?: string;
      category: string;
      fileUrl: string;
      thumbnailUrl?: string;
      isPremium?: boolean;
    },
  ) {
    const tenant = tenantId || 'default';
    return this.db.resourceToolkit.create({
      data: {
        tenantId: tenant,
        title: data.title,
        description: data.description || '',
        category: data.category,
        fileUrl: data.fileUrl,
        thumbnailUrl: data.thumbnailUrl,
        isPremium: data.isPremium || false,
      },
    });
  }

  async updateToolkit(
    tenantId: string,
    id: string,
    data: {
      title?: string;
      description?: string;
      category?: string;
      fileUrl?: string;
      thumbnailUrl?: string;
      isPremium?: boolean;
    },
  ) {
    const tenant = tenantId || 'default';
    const existing = await this.db.resourceToolkit.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!existing) throw new NotFoundException('Resource toolkit not found.');

    return this.db.resourceToolkit.update({
      where: { id },
      data,
    });
  }

  async deleteToolkit(tenantId: string, id: string) {
    const tenant = tenantId || 'default';
    const existing = await this.db.resourceToolkit.findFirst({
      where: { id, tenantId: tenant },
    });
    if (!existing) throw new NotFoundException('Resource toolkit not found.');

    await this.db.resourceToolkit.delete({ where: { id } });
    return { status: 'success', message: 'Resource toolkit deleted successfully.' };
  }
}
