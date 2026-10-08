import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LockdownGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user.sub;
    const attemptId = request.params.id; // Assuming URL structure /attempts/:id

    if (!attemptId) return true; // Not an attempt-specific route

    const attempt = await this.prisma.extended.examAttempt.findUnique({
      where: { id: attemptId },
    });

    if (attempt && attempt.status === 'TERMINATED_BY_PROCTOR') {
      throw new ForbiddenException(
        'Your exam has been locked due to proctoring violations.',
      );
    }

    return true;
  }
}
