import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HostelService {
  constructor(private readonly prisma: PrismaService) {}

  async createHostel(dto: any) {
    return this.prisma.extended.hostel.create({
      data: dto,
    });
  }

  async getHostels() {
    return this.prisma.extended.hostel.findMany({
      include: { rooms: true },
    });
  }

  async allocateRoom(roomId: string, userId: string) {
    return this.prisma.extended.roomAllocation.create({
      data: {
        roomId,
        userId,
      },
    });
  }
}
