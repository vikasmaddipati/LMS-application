import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { StoreService } from './store.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise EdTech Marketplace & Store')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('marketplace')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @ApiOperation({
    summary: 'Get marketplace products with filters and purchase state',
  })
  async getProducts(@Request() req: any, @Query() query: any) {
    return this.storeService.getMarketplaceProducts(
      req.user?.tenantId || 'default',
      query,
      req.user?.sub || req.user?.userId,
    );
  }

  @Get('product/:id')
  @ApiOperation({ summary: 'Get product detail by ID' })
  async getProductById(@Param('id') id: string) {
    return this.storeService.getProductById(id);
  }

  @Post('cart')
  @ApiOperation({ summary: 'Add product to shopping cart' })
  async addToCart(@Request() req: any, @Body('productId') productId: string) {
    return this.storeService.addToCart(req.user.sub, productId);
  }

  @Get('cart')
  @ApiOperation({ summary: 'Get active cart items & order summary' })
  async getCart(@Request() req: any) {
    return this.storeService.getCart(req.user.sub);
  }

  @Delete('cart/:cartItemId')
  @ApiOperation({ summary: 'Remove item from shopping cart' })
  async removeFromCart(
    @Request() req: any,
    @Param('cartItemId') cartItemId: string,
  ) {
    return this.storeService.removeFromCart(req.user.sub, cartItemId);
  }

  @Post('coupons/apply')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate coupon and calculate discount' })
  async applyCoupon(
    @Body('code') code: string,
    @Body('subtotal') subtotal: number,
  ) {
    return this.storeService.applyCoupon(code, subtotal || 1000);
  }

  @Post('checkout')
  @ApiOperation({
    summary: 'Checkout order, create enrollment, and update dashboard state',
  })
  async checkoutOrder(
    @Request() req: any,
    @Body() body: { paymentMethod: string; couponCode?: string },
  ) {
    return this.storeService.checkoutOrder(
      req.user.tenantId,
      req.user.sub,
      body,
    );
  }

  @Post('wishlist')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Toggle wishlist item' })
  async toggleWishlist(
    @Request() req: any,
    @Body('productId') productId: string,
  ) {
    return this.storeService.toggleWishlist(req.user.sub, productId);
  }

  @Get('wishlist')
  @ApiOperation({ summary: 'Get student wishlist' })
  async getWishlist(@Request() req: any) {
    return this.storeService.getWishlist(req.user.sub);
  }

  @Post('compare')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Compare courses side-by-side' })
  async compareCourses(@Body('productIds') productIds: string[]) {
    return this.storeService.compareCourses(productIds || []);
  }
}
