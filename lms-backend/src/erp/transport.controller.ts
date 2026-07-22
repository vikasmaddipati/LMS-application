import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { TransportService } from './transport.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/erp/transport')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransportController {
  constructor(private readonly transportService: TransportService) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  async createRoute(@Body() dto: any) {
    return this.transportService.createRoute(dto);
  }

  @Get()
  async getRoutes() {
    return this.transportService.getRoutes();
  }
}
