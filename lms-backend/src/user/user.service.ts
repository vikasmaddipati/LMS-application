import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(tenantId: string, userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatarUrl: true,
        isEmailVerified: true,
        mfaStatus: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async updateProfile(
    tenantId: string,
    userId: string,
    data: { firstName?: string; lastName?: string; phone?: string; avatarUrl?: string },
  ) {
    await this.getProfile(tenantId, userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, phone: true, avatarUrl: true },
    });
  }

  async changePassword(
    tenantId: string,
    userId: string,
    dto: { oldPassword: string; newPassword: string },
  ) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
    });
    if (!user) throw new NotFoundException('User not found.');

    const isMatch = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!isMatch) throw new BadRequestException('Current password is incorrect.');

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashed },
    });

    // Revoke all sessions for security
    await this.prisma.userSession.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });

    return { message: 'Password changed successfully. Please login again.' };
  }

  async listUsers(
    tenantId: string,
    query: { page?: number; limit?: number; role?: string; search?: string },
  ) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, query.limit || 20);
    const skip = (page - 1) * limit;

    const where: any = { tenantId, deletedAt: null };
    if (query.role) where.role = query.role;
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { email: { contains: query.search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          phone: true,
          avatarUrl: true,
          isSuspended: true,
          isEmailVerified: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getUserById(tenantId: string, userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        role: true, phone: true, avatarUrl: true, isSuspended: true,
        isEmailVerified: true, mfaStatus: true, maxAllowedDevices: true,
        createdAt: true,
        enrollments: { select: { courseId: true, enrolledAt: true, progressPct: true } },
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async suspendUser(tenantId: string, userId: string) {
    await this.getUserById(tenantId, userId);
    await this.prisma.user.update({
      where: { id: userId },
      data: { isSuspended: true },
    });
    await this.prisma.userSession.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
    return { message: 'User suspended and all sessions revoked.' };
  }

  async unsuspendUser(tenantId: string, userId: string) {
    await this.getUserById(tenantId, userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { isSuspended: false },
    });
  }

  async softDeleteUser(tenantId: string, userId: string) {
    await this.getUserById(tenantId, userId);
    await this.prisma.userSession.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
    return this.prisma.user.update({
      where: { id: userId },
      data: { deletedAt: new Date() },
    });
  }

  async getSessions(userId: string) {
    return this.prisma.userSession.findMany({
      where: { userId, isRevoked: false, expiresAt: { gt: new Date() } },
      select: {
        id: true, deviceFingerprint: true, deviceOs: true,
        ipAddress: true, createdAt: true, expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await this.prisma.userSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException('Session not found.');
    await this.prisma.userSession.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });
    return { message: 'Session revoked.' };
  }

  async revokeAllSessions(userId: string) {
    await this.prisma.userSession.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });
    return { message: 'All sessions revoked.' };
  }

  async getDashboardStats(tenantId: string, userId: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true, thumbnailUrl: true, slug: true } } },
      orderBy: { enrolledAt: 'desc' },
      take: 5,
    });

    const totalEnrollments = await this.prisma.enrollment.count({ where: { userId } });

    return {
      totalEnrollments,
      recentCourses: enrollments,
    };
  }
}
