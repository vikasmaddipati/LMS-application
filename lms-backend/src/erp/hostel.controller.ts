import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { HostelService } from './hostel.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/erp/hostels')
@UseGuards(JwtAuthGuard, RolesGuard)
export class HostelController {
  constructor(private readonly hostelService: HostelService) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  async createHostel(@Body() dto: any) {
    return this.hostelService.createHostel(dto);
  }

  @Get()
  async getHostels() {
    return this.hostelService.getHostels();
  }

  @Post('allocate')
  @Roles('ADMIN')
  async allocateRoom(@Body() dto: { roomId: string; userId: string }) {
    return this.hostelService.allocateRoom(dto.roomId, dto.userId);
  }
}
