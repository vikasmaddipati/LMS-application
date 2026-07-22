import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, WhatsAppLoginDto } from './dto/login.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new student within a specific tenant.' })
  @ApiResponse({ status: 201, description: 'User registered successfully.' })
  async register(@Body() registerDto: RegisterDto) {
    const result = await this.authService.register(registerDto);
    return { status: 'success', data: result };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login using Email and Password.' })
  @ApiResponse({ status: 200, description: 'JWT Token generated.' })
  async login(@Body() loginDto: LoginDto) {
    const result = await this.authService.loginWithEmail(loginDto);
    return { status: 'success', data: result };
  }

  @Post('whatsapp-login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login using WhatsApp OTP-less.' })
  async whatsappLogin(@Body() whatsappDto: WhatsAppLoginDto) {
    const result = await this.authService.loginWithWhatsApp(whatsappDto);
    return { status: 'success', data: result };
  }
}
