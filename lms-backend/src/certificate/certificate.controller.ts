import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  Response,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Response as Res } from 'express';

@ApiTags('Certificates')
@Controller(['certificates', 'certificate'])
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('generate/:courseId')
  @ApiOperation({ summary: 'Issue completion certificate upon 100% course completion' })
  async generateCertificate(
    @Request() req: any,
    @Param('courseId') courseId: string,
  ) {
    const userId = req.user.sub || req.user.userId;
    const tenantId = req.user.tenantId || 'default';
    return this.certificateService.checkEligibilityAndIssue(
      tenantId,
      userId,
      courseId,
    );
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('my-certificates')
  @ApiOperation({ summary: 'Get all certificates issued to current student' })
  async getMyCertificates(@Request() req: any) {
    const userId = req.user.sub || req.user.userId;
    return this.certificateService.getMyCertificates(userId);
  }

  // Public verification endpoint
  @Get('verify/:certificateNo')
  @ApiOperation({ summary: 'Publicly verify certificate authenticity and status' })
  async verifyCertificate(@Param('certificateNo') certificateNo: string) {
    return this.certificateService.verifyCertificate(certificateNo);
  }

  // Revocation endpoint (Admin / Instructor only)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.INSTRUCTOR)
  @ApiBearerAuth()
  @Post('revoke/:certificateNo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke an issued certificate (Admin/Instructor only)' })
  async revokeCertificate(
    @Param('certificateNo') certificateNo: string,
    @Body('reason') reason?: string,
  ) {
    return this.certificateService.revokeCertificate(certificateNo, reason);
  }

  // Public/Protected download endpoint
  @Get('download/:certificateNo')
  @ApiOperation({ summary: 'Download certificate PDF document' })
  async downloadCertificate(
    @Param('certificateNo') certificateNo: string,
    @Response() res: Res,
  ) {
    const cert = await this.certificateService.verifyCertificate(certificateNo);
    if (!cert) throw new NotFoundException('Certificate not found');

    const pdfBuffer =
      await this.certificateService.generateCertificatePDF(cert);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="certificate-${certificateNo}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  }
}
