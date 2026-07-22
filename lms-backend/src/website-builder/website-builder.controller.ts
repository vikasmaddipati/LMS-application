import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { WebsiteBuilderService } from './website-builder.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('api/v1/website-builder')
export class WebsiteBuilderController {
  constructor(private readonly websiteBuilderService: WebsiteBuilderService) {}

  @Post('pages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'SUPER_ADMIN')
  async upsertLandingPage(@Body() dto: any) {
    return this.websiteBuilderService.upsertLandingPage(dto);
  }

  // Public route to render the page
  @Get('pages/:slug')
  async getLandingPage(@Param('slug') slug: string) {
    return this.websiteBuilderService.getLandingPageBySlug(slug);
  }
}
