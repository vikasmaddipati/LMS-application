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
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        tenantId: true,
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
        studentProfile: true,
      },
    });
    if (!user) throw new NotFoundException('User profile not found.');
    return {
      ...user,
      userRole: user.role,
    };
  }

  async getFullProfile(tenantId: string, userId: string) {
    const user = await this.getProfile(tenantId, userId);
    let profile = user.studentProfile;
    if (!profile) {
      profile = await this.prisma.studentProfile.create({
        data: { userId },
      });
    }

    const completion = this.calculateCompletion(user, profile);
    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
      },
      profile,
      completion,
    };
  }

  async updateAvatarUrl(
    tenantId: string,
    userId: string,
    avatarUrl: string | null,
  ) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
    });
  }

  async updateFullProfile(tenantId: string, userId: string, data: any) {
    try {
      const user = await this.getProfile(tenantId, userId);

      // Update core user attributes safely
      if (
        data.firstName ||
        data.lastName !== undefined ||
        data.phone !== undefined ||
        data.avatarUrl !== undefined
      ) {
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            ...(data.firstName && { firstName: data.firstName }),
            ...(data.lastName !== undefined && { lastName: data.lastName }),
            ...(data.phone !== undefined && { phone: data.phone }),
            ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
          },
        });
      }

      // Upsert StudentProfile
      const existingProfile = await this.prisma.studentProfile.findUnique({
        where: { userId },
      });

      let goalsArray = (existingProfile as any)?.goals;
      if (Array.isArray(data.goals)) {
        goalsArray = data.goals;
      } else if (typeof data.goals === 'string') {
        try {
          goalsArray = JSON.parse(data.goals);
        } catch {
          goalsArray = data.goals.split(',').map((s: string) => s.trim());
        }
      }

      let interestsArray = (existingProfile as any)?.interests;
      if (Array.isArray(data.interests)) {
        interestsArray = data.interests;
      } else if (typeof data.interests === 'string') {
        try {
          interestsArray = JSON.parse(data.interests);
        } catch {
          interestsArray = data.interests
            .split(',')
            .map((s: string) => s.trim());
        }
      }

      let skillsArray = (existingProfile as any)?.skills;
      if (Array.isArray(data.skills)) {
        skillsArray = data.skills;
      } else if (typeof data.skills === 'string') {
        try {
          skillsArray = JSON.parse(data.skills);
        } catch {
          skillsArray = data.skills.split(',').map((s: string) => s.trim());
        }
      }

      let socialLinksObj = (existingProfile as any)?.socialLinks;
      if (data.socialLinks && typeof data.socialLinks === 'object') {
        socialLinksObj = data.socialLinks;
      } else if (typeof data.socialLinks === 'string') {
        try {
          socialLinksObj = JSON.parse(data.socialLinks);
        } catch {
          socialLinksObj = {};
        }
      }

      const profileData = {
        mobile:
          data.mobile ?? existingProfile?.mobile ?? data.phone ?? user.phone,
        countryCode: data.countryCode ?? existingProfile?.countryCode ?? '+91',
        gender: data.gender ?? existingProfile?.gender,
        dob: data.dob ?? existingProfile?.dob,
        city: data.city ?? existingProfile?.city,
        state: data.state ?? existingProfile?.state,
        country: data.country ?? existingProfile?.country ?? 'India',
        college: data.college ?? existingProfile?.college,
        school: data.school ?? existingProfile?.school,
        university: data.university ?? existingProfile?.university,
        gradeClass: data.gradeClass ?? existingProfile?.gradeClass,
        academicLevel:
          data.academicLevel ??
          (existingProfile as any)?.academicLevel ??
          data.gradeClass ??
          existingProfile?.gradeClass,
        year: data.year ?? existingProfile?.year,
        branch: data.branch ?? existingProfile?.branch,
        goals: goalsArray ?? [],
        interests: interestsArray ?? [],
        skills: skillsArray ?? [],
        socialLinks: socialLinksObj ?? {},
        learningStyle: data.learningStyle ?? existingProfile?.learningStyle,
        preferredLanguage:
          data.preferredLanguage ??
          existingProfile?.preferredLanguage ??
          'English',
        timezone: data.timezone ?? existingProfile?.timezone ?? 'Asia/Kolkata',
        bio: data.bio ?? existingProfile?.bio,
        isOnboardingDone:
          data.isOnboardingDone ?? existingProfile?.isOnboardingDone ?? true,
      };

      const updatedUser = await this.prisma.user.findUnique({
        where: { id: userId },
      });
      const updatedProfile = await this.prisma.studentProfile.upsert({
        where: { userId },
        create: { userId, ...profileData },
        update: profileData,
      });

      const completion = this.calculateCompletion(updatedUser, updatedProfile);

      // Update completion percentage in DB
      await this.prisma.studentProfile.update({
        where: { userId },
        data: { completionPct: completion.percentage },
      });

      return {
        message: 'Profile updated successfully.',
        user: updatedUser,
        profile: { ...updatedProfile, completionPct: completion.percentage },
        completion,
      };
    } catch (err: any) {
      throw new BadRequestException(
        `Profile update failed: ${err.message || 'Invalid profile data provided.'}`,
      );
    }
  }

  async getUserPreferences(tenantId: string, userId: string) {
    let pref = await this.prisma.studentDashboardPreference.findUnique({
      where: { userId },
    });
    if (!pref) {
      pref = await this.prisma.studentDashboardPreference.create({
        data: {
          tenantId,
          userId,
          darkMode: false,
          widgetLayout: {
            emailNotifications: true,
            smsNotifications: true,
            whatsappNotifications: true,
          },
        },
      });
    }
    return pref;
  }

  async updateUserPreferences(tenantId: string, userId: string, data: any) {
    const existing = await this.getUserPreferences(tenantId, userId);
    return this.prisma.studentDashboardPreference.update({
      where: { userId },
      data: {
        darkMode:
          data.darkMode !== undefined ? data.darkMode : existing.darkMode,
        widgetLayout: data.widgetLayout ? data.widgetLayout : data,
      },
    });
  }

  calculateCompletion(user: any, profile: any) {
    let score = 0;
    const checklist: {
      field: string;
      label: string;
      points: number;
      completed: boolean;
    }[] = [];

    // Name (10%)
    const nameDone = !!(user?.firstName && user?.lastName);
    score += nameDone ? 10 : 0;
    checklist.push({
      field: 'name',
      label: 'Full Name',
      points: 10,
      completed: nameDone,
    });

    // Mobile (10%)
    const mobileDone = !!(profile?.mobile || user?.phone);
    score += mobileDone ? 10 : 0;
    checklist.push({
      field: 'mobile',
      label: 'Mobile Number',
      points: 10,
      completed: mobileDone,
    });

    // Bio (10%)
    const bioDone = !!(profile?.bio && profile.bio.trim().length > 0);
    score += bioDone ? 10 : 0;
    checklist.push({
      field: 'bio',
      label: 'Bio / About You',
      points: 10,
      completed: bioDone,
    });

    // Academic Level (10%)
    const academicDone = !!(profile?.academicLevel || profile?.gradeClass);
    score += academicDone ? 10 : 0;
    checklist.push({
      field: 'academicLevel',
      label: 'Academic Level / Grade',
      points: 10,
      completed: academicDone,
    });

    // College / School (10%)
    const instDone = !!(
      profile?.college ||
      profile?.school ||
      profile?.university
    );
    score += instDone ? 10 : 0;
    checklist.push({
      field: 'college',
      label: 'College / Institution',
      points: 10,
      completed: instDone,
    });

    // Goals (15%)
    const goalsDone = Array.isArray(profile?.goals) && profile.goals.length > 0;
    score += goalsDone ? 15 : 0;
    checklist.push({
      field: 'goals',
      label: 'Learning Goals',
      points: 15,
      completed: goalsDone,
    });

    // Interests (15%)
    const interestsDone =
      Array.isArray(profile?.interests) && profile.interests.length > 0;
    score += interestsDone ? 15 : 0;
    checklist.push({
      field: 'interests',
      label: 'Interests',
      points: 15,
      completed: interestsDone,
    });

    // Skills (10%)
    const skillsDone =
      Array.isArray(profile?.skills) && profile.skills.length > 0;
    score += skillsDone ? 10 : 0;
    checklist.push({
      field: 'skills',
      label: 'Skills',
      points: 10,
      completed: skillsDone,
    });

    // Social Links (10%)
    const socialDone =
      profile?.socialLinks &&
      typeof profile.socialLinks === 'object' &&
      Object.keys(profile.socialLinks).length > 0;
    score += socialDone ? 10 : 0;
    checklist.push({
      field: 'socialLinks',
      label: 'Social Links',
      points: 10,
      completed: !!socialDone,
    });

    return {
      percentage: score,
      isComplete: score >= 100,
      checklist,
    };
  }

  async updateAvatar(tenantId: string, userId: string, avatarUrl: string) {
    await this.getProfile(tenantId, userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      select: { id: true, avatarUrl: true },
    });
  }

  async deleteAvatar(tenantId: string, userId: string) {
    await this.getProfile(tenantId, userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      select: { id: true, avatarUrl: true },
    });
  }

  async updateProfile(
    tenantId: string,
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      avatarUrl?: string;
      [key: string]: any;
    },
  ) {
    await this.getProfile(tenantId, userId);
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.firstName && { firstName: data.firstName }),
        ...(data.lastName !== undefined && { lastName: data.lastName }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
      },
      select: {
        id: true,
        tenantId: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatarUrl: true,
      },
    });
    return {
      ...updated,
      userRole: updated.role,
    };
  }

  async createUser(
    tenantId: string,
    dto: {
      email: string;
      firstName: string;
      lastName?: string;
      password?: string;
      role?: string;
      phone?: string;
    },
  ) {
    const existing = await this.prisma.user.findFirst({
      where: { tenantId, email: dto.email },
    });
    if (existing)
      throw new ConflictException('User email already exists in this tenant.');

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
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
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
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
      },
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
    if (!isMatch)
      throw new BadRequestException('Current password is incorrect.');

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
          tenantId: true,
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
        id: true,
        tenantId: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        phone: true,
        avatarUrl: true,
        isSuspended: true,
        isEmailVerified: true,
        mfaStatus: true,
        maxAllowedDevices: true,
        createdAt: true,
        studentProfile: true,
        enrollments: {
          select: { courseId: true, enrolledAt: true, progressPct: true },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return {
      ...user,
      userRole: user.role,
    };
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
        id: true,
        deviceFingerprint: true,
        deviceOs: true,
        ipAddress: true,
        createdAt: true,
        expiresAt: true,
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
    const [students, teachers, coursesCount, recentEnrollments] =
      await Promise.all([
        this.prisma.user.count({
          where: { tenantId, role: 'STUDENT', deletedAt: null },
        }),
        this.prisma.user.count({
          where: { tenantId, role: 'INSTRUCTOR', deletedAt: null },
        }),
        this.prisma.course.count({ where: { tenantId } }),
        this.prisma.enrollment.findMany({
          where: { user: { tenantId } },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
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
        completionRate: '88%',
      },
      recentEnrollments: recentEnrollments.map((e: any) => ({
        id: e.id,
        name:
          `${e.user.firstName} ${e.user.lastName || ''}`.trim() || e.user.email,
        course: e.course.title,
        time: new Date(e.enrolledAt).toLocaleDateString(),
      })),
    };
  }

  async getDashboardStats(tenantId: string, userId: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          select: { id: true, title: true, thumbnailUrl: true, slug: true },
        },
      },
      orderBy: { enrolledAt: 'desc' },
      take: 5,
    });

    const totalEnrollments = await this.prisma.enrollment.count({
      where: { userId },
    });

    return {
      totalEnrollments,
      recentCourses: enrollments,
    };
  }
}
