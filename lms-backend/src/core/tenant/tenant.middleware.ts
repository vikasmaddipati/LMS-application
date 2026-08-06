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
    private prisma: PrismaService
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let tenantId: string | undefined;

    // 1. Try to extract from Authorization Bearer token (JWT)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = this.jwtService.verify(token, {
          secret: process.env.JWT_SECRET || 'lms-super-secret-jwt-key-change-in-production-min-32-chars'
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

    // 3. Resolve via Custom Domain or Subdomain Slug
    if (!tenantId) {
      const host = req.headers.host || '';
      const slugMatch = host.split('.')[0];
      
      try {
        const tenant = await this.prisma.tenant.findFirst({
          where: {
            OR: [
              { customDomain: host },
              { slug: slugMatch }
            ]
          },
          select: { id: true }
        });

        if (tenant) {
          tenantId = tenant.id;
        }
      } catch (err: any) {
        this.logger.warn(`MySQL connection pending during tenant lookup for ${host}. Defaulting tenant context.`);
        tenantId = 'default';
      }
    }

    tenantContext.run({ tenantId: tenantId || 'default' }, () => {
      next();
    });
  }
}
