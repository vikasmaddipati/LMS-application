import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TransportService {
  constructor(private readonly prisma: PrismaService) {}

  async createRoute(dto: any) {
    return this.prisma.extended.transportRoute.create({
      data: dto,
    });
  }

  async getRoutes() {
    return this.prisma.extended.transportRoute.findMany();
  }
}
