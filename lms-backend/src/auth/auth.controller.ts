import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Patch,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Request,
  UseGuards,
  Param,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, WhatsAppLoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password-reset.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Authentication & Security')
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
    const result = await this.authService.loginWithEmail(dto, slug, {
      userAgent,
      ipAddress,
    });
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
    const result = await this.authService.loginWithWhatsApp(dto, slug, {
      userAgent,
      ipAddress,
    });
    return { status: 'success', data: result };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get currently authenticated user identity.' })
  async getMe(@Request() req: any) {
    const userId = req.user?.sub || req.user?.id || req.user?.userId;
    const result = await this.authService.getAuthMe(userId);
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
    const result = await this.authService.logout(
      req.user.sub,
      refreshToken || '',
    );
    return { status: 'success', data: result };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change user password with validation' })
  async changePassword(
    @Request() req: any,
    @Body() dto: { currentPassword: string; newPassword: string },
  ) {
    return this.authService.changePassword(
      req.user.sub || req.user.userId,
      dto.currentPassword,
      dto.newPassword,
    );
  }

  @Post('2fa/enable')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enable or disable 2FA authentication' })
  async toggle2FA(@Request() req: any, @Body('enable') enable: boolean) {
    return this.authService.toggle2FA(req.user.sub || req.user.userId, enable);
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get active sessions and login history' })
  async getSessions(@Request() req: any) {
    return this.authService.getSessions(req.user.sub || req.user.userId);
  }

  @Delete('sessions/other')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout all other active devices' })
  async revokeOtherSessions(@Request() req: any) {
    return this.authService.revokeOtherSessions(
      req.user.sub || req.user.userId,
    );
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a password reset OTP.' })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Headers('x-tenant-slug') tenantSlug?: string,
  ) {
    const result = await this.authService.forgotPassword(
      dto.email,
      tenantSlug || 'default',
    );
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
}
