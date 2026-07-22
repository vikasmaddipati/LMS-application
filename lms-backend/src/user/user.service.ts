import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Fetches a user's profile.
   * SECURITY: Strictly enforces tenant boundaries by requiring the tenantId
   * from the JWT payload along with the userId.
   */
  async getProfile(tenantId: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
        tenantId: tenantId, // Strict boundary
      },
      select: {
        id: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
        // Do not select passwordHash
      }
    });

    if (!user) {
      throw new NotFoundException('User profile not found in this organization.');
    }

    return user;
  }
}
