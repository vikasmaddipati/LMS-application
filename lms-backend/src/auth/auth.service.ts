import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto, WhatsAppLoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Registers a new user inside a specific tenant boundary.
   */
  async register(dto: RegisterDto) {
    let tenantId = dto.tenantId;
    if (!tenantId) {
      // Find or create default tenant for open registrations
      let defaultTenant = await this.prisma.tenant.findFirst({ where: { slug: 'default' } });
      if (!defaultTenant) {
        defaultTenant = await this.prisma.tenant.create({
          data: { name: 'Default Organization', slug: 'default' }
        });
      }
      tenantId = defaultTenant.id;
    }

    const existingUser = await this.prisma.user.findUnique({
      where: {
        tenantId_email: {
          tenantId: tenantId,
          email: dto.email,
        }
      }
    });

    if (existingUser) {
      throw new BadRequestException('User already exists in this organization.');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    const user = await this.prisma.user.create({
      data: {
        tenantId: tenantId,
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName || null,
        passwordHash: hashedPassword,
        role: 'STUDENT',
      },
    });

    return this.generateTokenResponse(user);
  }

  /**
   * Classic Email/Password Login
   */
  async loginWithEmail(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: {
        tenantId_email: {
          tenantId: dto.tenantId,
          email: dto.email,
        }
      }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    return this.generateTokenResponse(user);
  }

  /**
   * WhatsApp OTP-less Login Workflow (Boilerplate)
   * Integrates conceptually with @itsukichan/baileys or standard OTP provider
   */
  async loginWithWhatsApp(dto: WhatsAppLoginDto) {
    // 1. Verify OTP using external provider (e.g. Firebase, Twilio, or Baileys Bot DB)
    const isOtpValid = await this.verifyOtp(dto.phone, dto.otp);
    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid or expired OTP.');
    }

    // 2. Find or Create user based on phone number within the tenant
    let user = await this.prisma.user.findFirst({
      where: {
        tenantId: dto.tenantId,
        phone: dto.phone,
      }
    });

    if (!user) {
      // Auto-register via WhatsApp
      user = await this.prisma.user.create({
        data: {
          tenantId: dto.tenantId,
          email: `${dto.phone}@whatsapp.local`, // Placeholder email
          phone: dto.phone,
          passwordHash: await bcrypt.hash(Date.now().toString(), 10), // Random fallback
          role: 'STUDENT',
        }
      });
    }

    return this.generateTokenResponse(user);
  }

  private async verifyOtp(phone: string, otp: string): Promise<boolean> {
    // Mock OTP verification (123456 is valid for testing)
    return otp === '123456';
  }

  private generateTokenResponse(user: any) {
    // CRITICAL: The tenantId is injected directly into the JWT payload.
    // This allows the JWT Guard to extract it automatically without relying on body parameters.
    const payload = { sub: user.id, email: user.email, role: user.role, tenantId: user.tenantId, firstName: user.firstName, lastName: user.lastName };
    
    return {
      accessToken: this.jwtService.sign(payload, { secret: process.env.JWT_SECRET || 'super-secret' }),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        tenantId: user.tenantId
      }
    };
  }
}
