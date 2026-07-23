import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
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

  async createUser(tenantId: string, dto: { email: string; firstName: string; lastName?: string; password?: string; role?: string; phone?: string }) {
    const existing = await this.prisma.user.findFirst({
      where: { tenantId, email: dto.email },
    });
    if (existing) throw new ConflictException('User email already exists in this tenant.');

    const hashedPassword = await bcrypt.hash(dto.password || 'User@123456', 10);
    return this.prisma.user.create({
      data: {
        tenantId,
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName || null,
        passwordHash: hashedPassword,
        role: (dto.role as any) || 'STUDENT',
        phone: dto.phone || null,
        isEmailVerified: true,
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    });
  }

  async updateUser(tenantId: string, userId: string, dto: any) {
    await this.getUserById(tenantId, userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName !== undefined && { lastName: dto.lastName }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.role && { role: dto.role }),
      },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, phone: true },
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

    await this.prisma.userSession.updateMany({
      where: { userId },
      data: { isRevoked: true },
    });

    return { message: 'Password changed successfully.' };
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
    return { message: 'User suspended and sessions revoked.' };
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

  async getAdminDashboard(tenantId: string) {
    const [students, teachers, coursesCount, recentEnrollments] = await Promise.all([
      this.prisma.user.count({ where: { tenantId, role: 'STUDENT', deletedAt: null } }),
      this.prisma.user.count({ where: { tenantId, role: 'INSTRUCTOR', deletedAt: null } }),
      this.prisma.course.count({ where: { tenantId } }),
      this.prisma.enrollment.findMany({
        where: { user: { tenantId } },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          course: { select: { title: true } },
        },
        orderBy: { enrolledAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      kpi: {
        totalStudents: students,
        totalTeachers: teachers,
        activeCourses: coursesCount,
        completionRate: "88%",
      },
      recentEnrollments: recentEnrollments.map(e => ({
        id: e.id,
        name: `${e.user.firstName} ${e.user.lastName || ''}`.trim() || e.user.email,
        course: e.course.title,
        time: new Date(e.enrolledAt).toLocaleDateString(),
      })),
    };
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
