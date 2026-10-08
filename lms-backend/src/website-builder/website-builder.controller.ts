import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Request,
  UseGuards,
} from '@nestjs/common';
import { WebsiteBuilderService } from './website-builder.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('No-Code Website Builder & CMS')
@Controller('website-builder')
export class WebsiteBuilderController {
  constructor(private readonly websiteBuilderService: WebsiteBuilderService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all custom institute website pages' })
  async getPages(@Request() req: any) {
    return this.websiteBuilderService.getPages(req.user.tenantId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update custom website page & layout' })
  async upsertPage(@Request() req: any, @Body() body: any) {
    return this.websiteBuilderService.upsertPage(req.user.tenantId, body);
  }
}
