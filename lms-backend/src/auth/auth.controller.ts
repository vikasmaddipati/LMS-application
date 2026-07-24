import {
  Controller, Post, Get, Put, Delete,
  Body, Headers, HttpCode, HttpStatus,
  Request, UseGuards, Param,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, WhatsAppLoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password-reset.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user within a tenant.' })
  async register(
    @Body() dto: RegisterDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const result = await this.authService.register({
      ...dto,
      tenantId: tenantSlug || dto.tenantId,
    });
    return { status: 'success', data: result };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password.' })
  async login(
    @Body() dto: LoginDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Headers('user-agent') userAgent?: string,
    @Headers('x-forwarded-for') ipAddress?: string,
  ) {
    const slug = tenantSlug || (dto as any).tenantId || 'default';
    const result = await this.authService.loginWithEmail(dto, slug, { userAgent, ipAddress });
    return { status: 'success', data: result };
  }

  @Post('whatsapp-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login via WhatsApp OTP.' })
  async whatsappLogin(
    @Body() dto: WhatsAppLoginDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Headers('user-agent') userAgent?: string,
    @Headers('x-forwarded-for') ipAddress?: string,
  ) {
    const slug = tenantSlug || (dto as any).tenantId || 'default';
    const result = await this.authService.loginWithWhatsApp(dto, slug, { userAgent, ipAddress });
    return { status: 'success', data: result };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token.' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    const result = await this.authService.refreshTokens(refreshToken);
    return { status: 'success', data: result };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout and revoke current session.' })
  async logout(
    @Request() req: any,
    @Body('refreshToken') refreshToken: string,
  ) {
    const result = await this.authService.logout(req.user.sub, refreshToken || '');
    return { status: 'success', data: result };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset OTP.' })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const result = await this.authService.forgotPassword(dto.email, tenantSlug || 'default');
    return { status: 'success', data: result };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with OTP verification.' })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const result = await this.authService.resetPassword({
      email: dto.email,
      otp: dto.otp,
      newPassword: dto.newPassword,
      tenantSlug: tenantSlug || 'default',
    });
    return { status: 'success', data: result };
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate or auto-register via Google OAuth token.' })
  async googleLogin(
    @Body() body: { email: string; firstName: string; lastName?: string; avatarUrl?: string; googleId?: string },
    @Headers('x-tenant-slug') tenantSlug?: string,
    @Headers('user-agent') userAgent?: string,
    @Headers('x-forwarded-for') ipAddress?: string,
  ) {
    const slug = tenantSlug || 'global-university';
    const result = await this.authService.googleLogin(body, slug, { userAgent, ipAddress });
    return { status: 'success', data: result };
  }

  @Post('firebase-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Firebase Identity Provider authentication with multi-provider identity merging.' })
  async firebaseLogin(
    @Body() body: { firebaseToken: string; provider: string; email?: string; phone?: string; uid: string },
    @Headers('user-agent') userAgent?: string,
    @Headers('x-forwarded-for') ipAddress?: string,
  ) {
    const result = await this.authService.loginWithFirebase(body, { userAgent, ipAddress });
    return { status: 'success', data: result };
  }

  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dispatch 6-Digit OTP via Email, Phone SMS, or WhatsApp Business API.' })
  async sendOtp(@Body() body: { destination: string; type: 'EMAIL' | 'PHONE' | 'WHATSAPP' }) {
    return this.authService.sendOtp(body.destination, body.type || 'EMAIL');
  }

  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify 6-Digit OTP code and issue application tokens.' })
  async verifyOtp(
    @Body() body: { destination: string; otp: string; type: 'EMAIL' | 'PHONE' | 'WHATSAPP' },
    @Headers('user-agent') userAgent?: string,
    @Headers('x-forwarded-for') ipAddress?: string,
  ) {
    const result = await this.authService.verifyOtp(body.destination, body.otp, body.type || 'EMAIL', { userAgent, ipAddress });
    return { status: 'success', data: result };
  }
}



