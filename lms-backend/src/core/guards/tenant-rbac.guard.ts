import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../auth/decorators/roles.decorator';
import { PrismaService } from '../../prisma/prisma.service';

export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';

// Simple in-memory cache to replace Redis for permission caching
const permissionCache = new Map<
  string,
  { permissions: string[]; expiresAt: number }
>();
const CACHE_TTL_MS = 60000; // 60 seconds

@Injectable()
export class TenantRbacGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    const request = context.switchToHttp().getRequest();
    const user = request.user; // Assumes JWT Guard has run and populated req.user

    if (!user) {
      throw new UnauthorizedException(
        'Authentication token missing or invalid',
      );
    }

    // Super Admin bypasses tenant restrictions
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    // Verify tenant scope context matches token claims
    const headerTenantId = request.headers['x-tenant-id'];
    if (headerTenantId && user.tenantId && headerTenantId !== user.tenantId) {
      throw new ForbiddenException('Cross-tenant resource access blocked');
    }

    // Check Role Authorization
    if (requiredRoles && !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        'User role is insufficient for this endpoint',
      );
    }

    // Check Explicit Granular Permissions
    if (requiredPermissions && requiredPermissions.length > 0) {
      const cacheKey = `${user.tenantId}:${user.id}`;
      let grantedSlugs = new Set<string>();

      const cached = permissionCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) {
        grantedSlugs = new Set(cached.permissions);
      } else {
        // Cache miss or expired, fetch from MySQL
        const userPerms = await this.prisma.userPermission.findMany({
          where: {
            userId: user.id, // using user.id from token payload (which was mapped from user.id)
            tenantId: user.tenantId,
          },
          include: { permission: true },
        });

        const slugs = userPerms.map((p: any) => p.permission.slug);
        grantedSlugs = new Set(slugs);

        permissionCache.set(cacheKey, {
          permissions: slugs,
          expiresAt: Date.now() + CACHE_TTL_MS,
        });
      }

      const hasAllPermissions = requiredPermissions.every((perm) =>
        grantedSlugs.has(perm),
      );

      if (!hasAllPermissions) {
        throw new ForbiddenException(
          'Missing enterprise granular authorization permissions',
        );
      }
    }

    return true;
  }
}
