import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JWT_SECRET_KEY } from '../constants';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      this.logger.warn(`JwtAuthGuard Rejected: Token missing or invalid. Auth Header: "${request.headers.authorization}"`);
      throw new UnauthorizedException('Authentication token missing or invalid.');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: JWT_SECRET_KEY,
      });

      const userId = payload.sub || payload.id || payload.userId;
      if (!userId) {
        this.logger.warn('JwtAuthGuard Rejected: Token payload missing user ID (sub/id).');
        throw new UnauthorizedException('Invalid token payload structure.');
      }

      const rawRole = payload.role || payload.userRole || payload.type || 'STUDENT';
      const roleStr = typeof rawRole === 'string' ? rawRole.toUpperCase() : 'STUDENT';

      request['user'] = {
        ...payload,
        id: userId,
        sub: userId,
        userId: userId,
        tenantId: payload.tenantId || 'default',
        role: roleStr,
        userRole: roleStr,
      };
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      this.logger.error(`JwtAuthGuard Verification Failed: ${err.message}`);
      throw new UnauthorizedException(`Authentication failed: ${err.message || 'Invalid token'}.`);
    }
    return true;
  }



  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
