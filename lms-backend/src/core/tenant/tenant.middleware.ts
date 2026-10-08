import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { tenantContext } from './tenant.context';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TenantMiddleware.name);

  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let tenantId: string | undefined;

    // 1. Try to extract from Authorization Bearer token (JWT)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = this.jwtService.verify(token, {
          secret:
            process.env.JWT_SECRET ||
            'lms-super-secret-jwt-key-change-in-production-min-32-chars',
        });
        if (decoded && decoded.tenantId) {
          tenantId = decoded.tenantId;
        }
      } catch (e) {
        // Ignore invalid token here
      }
    }

    // 2. Direct Tenant ID Header (Internal API / Mobile app)
    if (!tenantId && req.headers['x-tenant-id']) {
      tenantId = req.headers['x-tenant-id'] as string;
    }

    // 3. Resolve via x-tenant-slug Header (Standard Frontend Client Header)
    const slugHeader = req.headers['x-tenant-slug'] as string;
    if (!tenantId && slugHeader) {
      try {
        const tenant = await this.prisma.tenant.findFirst({
          where: { slug: slugHeader },
          select: { id: true },
        });
        if (tenant) {
          tenantId = tenant.id;
        }
      } catch (err: any) {
        this.logger.warn(`Tenant lookup by slug '${slugHeader}' failed: ${err.message}`);
      }
    }

    // 4. Resolve via Custom Domain or Subdomain Host
    if (!tenantId) {
      const host = (req.headers.host || '').split(':')[0]; // strip port
      const isLocalhost = host === 'localhost' || host === '127.0.0.1';
      const slugMatch = !isLocalhost ? host.split('.')[0] : null;

      try {
        const whereClause: any[] = [{ customDomain: host }];
        if (slugMatch) {
          whereClause.push({ slug: slugMatch });
        }

        const tenant = await this.prisma.tenant.findFirst({
          where: { OR: whereClause },
          select: { id: true },
        });

        if (tenant) {
          tenantId = tenant.id;
        }
      } catch (err: any) {
        this.logger.warn(
          `Tenant lookup for host '${host}' failed: ${err.message}`,
        );
      }
    }

    // Attach resolved tenantId to express request
    (req as any).tenantId = tenantId;

    tenantContext.run({ tenantId: tenantId || 'default' }, () => {
      next();
    });
  }
}
