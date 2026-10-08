import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ResourcesService } from './resources.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Toolkits & Learning Resources')
@ApiBearerAuth()
@Controller('resources')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('toolkits')
  @ApiOperation({ summary: 'Get all downloadable resource toolkits' })
  async getToolkits(@Req() req: any, @Query('category') category?: string) {
    return this.resourcesService.getToolkits(req.user.tenantId, category);
  }

  @Post('toolkits')
  @Roles('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR')
  @ApiOperation({ summary: 'Create a new resource toolkit (Admin / Instructor)' })
  async createToolkit(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      description?: string;
      category: string;
      fileUrl: string;
      thumbnailUrl?: string;
      isPremium?: boolean;
    },
  ) {
    return this.resourcesService.createToolkit(req.user.tenantId, body);
  }

  @Get('toolkits/categories')
  @ApiOperation({ summary: 'Get all resource toolkit categories' })
  async getToolkitCategories(@Req() req: any) {
    return this.resourcesService.getToolkitCategories(req.user.tenantId);
  }

  @Put('toolkits/:id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'INSTRUCTOR')
  @ApiOperation({ summary: 'Update an existing resource toolkit' })
  async updateToolkit(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.resourcesService.updateToolkit(req.user.tenantId, id, body);
  }

  @Delete('toolkits/:id')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Delete a resource toolkit (Admin only)' })
  async deleteToolkit(@Req() req: any, @Param('id') id: string) {
    return this.resourcesService.deleteToolkit(req.user.tenantId, id);
  }

  @Post('toolkits/:id/download')
  @ApiOperation({ summary: 'Track resource toolkit download count' })
  async incrementDownload(@Param('id') id: string) {
    return this.resourcesService.incrementDownload(id);
  }
}
