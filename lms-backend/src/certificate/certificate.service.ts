import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import PDFDocument from 'pdfkit';
import { randomBytes } from 'crypto';

@Injectable()
export class CertificateService {
  private readonly logger = new Logger(CertificateService.name);

  constructor(private prisma: PrismaService) {}

  async checkEligibilityAndIssue(
    tenantId: string,
    userId: string,
    courseId: string,
  ) {
    // 1. Verify Enrollment & Course
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      include: { course: true, user: true },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found for this course.');
    }

    // 2. Strict Completion Validation: Progress must be 100%
    if (Number(enrollment.progressPct || 0) < 100) {
      throw new BadRequestException(
        `Cannot issue certificate: Course completion is at ${enrollment.progressPct}%. 100% completion is required.`,
      );
    }

    // 3. Determine if already issued
    const existing = await (this.prisma as any).issuedCertificate.findFirst({
      where: { userId, courseId },
    });

    if (existing) {
      return existing;
    }

    // 4. Issue the unique certificate
    const certNo = `CERT-${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`;
    const verificationUrl = `/verify-certificate/${certNo}`;

    const newCert = await (this.prisma as any).issuedCertificate.create({
      data: {
        tenantId: tenantId || 'default',
        userId,
        courseId,
        studentName:
          `${enrollment.user.firstName} ${enrollment.user.lastName || ''}`.trim() || 'Student',
        courseName: enrollment.course.title,
        certificateNo: certNo,
        verificationUrl,
      },
    });

    this.logger.log(`Issued certificate ${certNo} to user ${userId} for course ${courseId}`);
    return newCert;
  }

  async getMyCertificates(userId: string) {
    return (this.prisma as any).issuedCertificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async verifyCertificate(certificateNo: string) {
    const cert = await (this.prisma as any).issuedCertificate.findUnique({
      where: { certificateNo },
    });

    if (!cert) {
      throw new NotFoundException('Invalid Certificate Number');
    }

    const isRevoked = cert.verificationUrl && cert.verificationUrl.includes('REVOKED:');
    let revocationReason = null;
    if (isRevoked) {
      revocationReason = cert.verificationUrl.split('REVOKED:')[1] || 'Revoked by institution administration';
    }

    return {
      isValid: !isRevoked,
      status: isRevoked ? 'REVOKED' : 'ACTIVE',
      studentName: cert.studentName,
      courseName: cert.courseName,
      issuedAt: cert.issuedAt,
      certificateNo: cert.certificateNo,
      verificationUrl: cert.verificationUrl,
      revocationReason,
    };
  }

  async revokeCertificate(certificateNo: string, reason?: string) {
    const cert = await (this.prisma as any).issuedCertificate.findUnique({
      where: { certificateNo },
    });

    if (!cert) {
      throw new NotFoundException('Certificate not found.');
    }

    const updatedUrl = `/verify-certificate/${certificateNo}#REVOKED:${reason || 'Administrative revocation'}`;
    const updated = await (this.prisma as any).issuedCertificate.update({
      where: { certificateNo },
      data: { verificationUrl: updatedUrl },
    });

    this.logger.log(`Certificate ${certificateNo} revoked. Reason: ${reason}`);
    return {
      status: 'success',
      message: `Certificate ${certificateNo} has been revoked.`,
      certificateNo,
      isRevoked: true,
      reason,
    };
  }

  generateCertificatePDF(cert: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          layout: 'landscape',
          size: 'A4',
        });

        const buffers: Buffer[] = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
          const pdfData = Buffer.concat(buffers);
          resolve(pdfData);
        });

        // Border
        doc
          .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
          .stroke('#4F46E5');

        // Title
        doc
          .font('Helvetica-Bold')
          .fontSize(38)
          .fillColor('#1F2937')
          .text('CERTIFICATE OF COMPLETION', 0, 100, { align: 'center' });

        doc
          .font('Helvetica')
          .fontSize(18)
          .fillColor('#6B7280')
          .text('This is proudly awarded to', 0, 175, { align: 'center' });

        // Name
        doc
          .font('Helvetica-Bold')
          .fontSize(34)
          .fillColor('#4F46E5')
          .text(cert.studentName || 'Student', 0, 230, { align: 'center' });

        // Details
        doc
          .font('Helvetica')
          .fontSize(18)
          .fillColor('#6B7280')
          .text('for successful completion and mastery of', 0, 305, {
            align: 'center',
          });

        doc
          .font('Helvetica-Bold')
          .fontSize(24)
          .fillColor('#1F2937')
          .text(cert.courseName || 'Curriculum', 0, 355, { align: 'center' });

        // Footer / Meta
        doc
          .font('Helvetica')
          .fontSize(11)
          .fillColor('#9CA3AF')
          .text(`Certificate ID: ${cert.certificateNo}`, 60, 480)
          .text(
            `Issue Date: ${new Date(cert.issuedAt).toLocaleDateString()}`,
            60,
            500,
          )
          .text(`Verification: https://lms.com${cert.verificationUrl}`, 60, 520);

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
