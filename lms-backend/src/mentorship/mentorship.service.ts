import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MentorshipService {
  private readonly logger = new Logger(MentorshipService.name);

  constructor(private readonly prisma: PrismaService) {}

  private get db(): any {
    return this.prisma;
  }

  async getExperts(tenantId: string) {
    if (!this.db.mentorProfile) return [];
    return this.db.mentorProfile.findMany({
      where: {
        ...(tenantId ? { tenantId } : {}),
        isAvailable: true,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async getExpertSlots(mentorId: string) {
    if (!this.db.mentorshipSlot) return [];
    let resolvedMentorId = mentorId;
    if (this.db.mentorProfile) {
      const profile = await this.db.mentorProfile.findUnique({
        where: { id: mentorId },
        select: { userId: true },
      });
      if (profile?.userId) {
        resolvedMentorId = profile.userId;
      }
    }
    return this.db.mentorshipSlot.findMany({
      where: { mentorId: resolvedMentorId, startTime: { gte: new Date() }, isBooked: false },
      orderBy: { startTime: 'asc' },
    });
  }

  async createSlot(mentorId: string, startTime: Date, endTime: Date) {
    if (!this.db.mentorshipSlot) return null;
    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
      throw new BadRequestException('Invalid start or end time');
    }
    if (endTime <= startTime) {
      throw new BadRequestException('End time must be after start time');
    }

    // Auto-provision MentorProfile if missing
    if (this.db.mentorProfile && this.db.user) {
      const existingProfile = await this.db.mentorProfile.findUnique({
        where: { userId: mentorId },
      });
      if (!existingProfile) {
        const user = await this.db.user.findUnique({
          where: { id: mentorId },
          select: { tenantId: true, firstName: true, lastName: true },
        });
        if (user) {
          await this.db.mentorProfile.create({
            data: {
              tenantId: user.tenantId,
              userId: mentorId,
              headline: 'Certified Instructor & 1-on-1 Mentor',
              bio: `Personalized 1-on-1 mentoring and live coaching with ${user.firstName} ${user.lastName || ''}`.trim(),
              expertiseAreas: ['System Architecture', 'Software Engineering', 'Interview Prep'],
              hourlyRate: 50.0,
              isAvailable: true,
              rating: 5.0,
              reviewCount: 1,
            },
          });
        }
      }
    }

    return this.db.mentorshipSlot.create({
      data: {
        mentorId,
        startTime,
        endTime,
        isBooked: false,
      },
    });
  }

  async getMySlots(mentorId: string) {
    if (!this.db.mentorshipSlot) return [];
    return this.db.mentorshipSlot.findMany({
      where: { mentorId },
      orderBy: { startTime: 'desc' },
      take: 20,
    });
  }

  async bookSlot(studentId: string, slotId: string, studentNotes?: string) {
    if (!this.db.mentorshipBooking || !this.db.mentorshipSlot) return null;

    const slot = await this.db.mentorshipSlot.findUnique({
      where: { id: slotId },
    });
    if (!slot || slot.isBooked) {
      throw new NotFoundException('Slot not available');
    }

    // Mark as booked
    await this.db.mentorshipSlot.update({
      where: { id: slotId },
      data: { isBooked: true },
    });

    return this.db.mentorshipBooking.create({
      data: {
        slotId,
        mentorId: slot.mentorId,
        studentId,
        status: 'CONFIRMED',
        studentNotes,
        meetingUrl: `https://meet.jit.si/${slotId}`, // Simulated meeting URL
      },
    });
  }

  async getBookingsForMentor(mentorId: string) {
    if (!this.db.mentorshipBooking) return [];
    const bookings = await this.db.mentorshipBooking.findMany({
      where: { mentorId },
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (this.db.mentorshipSlot && bookings.length > 0) {
      const slotIds = bookings.map((b: any) => b.slotId).filter(Boolean);
      const slots = await this.db.mentorshipSlot.findMany({
        where: { id: { in: slotIds } },
      });
      const slotMap = new Map(slots.map((s: any) => [s.id, s]));
      return bookings.map((b: any) => ({
        ...b,
        slot: slotMap.get(b.slotId) || null,
      }));
    }

    return bookings;
  }

  async getBookingsForStudent(studentId: string) {
    if (!this.db.mentorshipBooking) return [];
    return this.db.mentorshipBooking.findMany({
      where: { studentId },
      include: {
        mentor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
