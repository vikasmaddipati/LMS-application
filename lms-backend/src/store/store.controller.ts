import { Controller, Get, Post, Query, Body, Param, UseGuards, Req } from '@nestjs/common';
import { StoreService } from './store.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/v1/store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('courses')
  async browseCourses(@Query('search') search: string) {
    return this.storeService.browseCourses(search);
  }

  @Get('courses/:slug')
  async getCourseDetails(@Param('slug') slug: string) {
    return this.storeService.getCourseDetails(slug);
  }

  @Post('cart/checkout')
  @UseGuards(JwtAuthGuard)
  async checkoutCart(@Body() body: { courseIds: string[] }, @Req() req: any) {
    const userId = req.user.sub;
    return this.storeService.checkout(userId, body.courseIds);
  }
}
