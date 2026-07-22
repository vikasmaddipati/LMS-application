import { Controller, Get, Param, UseGuards, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles('ADMIN', 'SUPER_ADMIN')
  async findAll() {
    // Uses the extended client to automatically inject the tenant ID from context
    return this.prisma.extended.user.findMany();
  }

  @Get(':id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  async findOne(@Param('id') id: string) {
    const user = await this.prisma.extended.user.findUnique({
      where: { id }
    });
    
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    
    return user;
  }
}
