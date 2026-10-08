import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

/**
 * @deprecated Unused early prototype. Production AI generation is handled by AIStudioService via AiProviderFactory.
 */
@Injectable()
export class StudioService {
  private readonly logger = new Logger(StudioService.name);

  /**
   * Mock Abstracted AI Slide Generator
   * In a real implementation, this would call OpenAI/Gemini APIs
   * and return a generated JSON structure or markdown.
   */
  async generateAISlides(topic: string, slideCount: number = 5) {
    this.logger.log(
      `[AI SERVICE] Generating ${slideCount} slides for topic: ${topic}`,
    );

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const slides = Array.from({ length: slideCount }).map((_, i) => ({
      id: `slide_${i + 1}`,
      title: `${topic} - Section ${i + 1}`,
      content: `Auto-generated bullet points about ${topic} for slide ${i + 1}...`,
      speakerNotes: `Make sure to emphasize the core concepts of section ${i + 1}.`,
    }));

    return {
      status: 'success',
      generatedSlides: slides,
    };
  }

  async generateDynamicCertificate(
    studentId: string,
    courseId: string,
    templateId: string,
  ) {
    this.logger.log(
      `[CERT ENGINE] Generating certificate for Student ${studentId} in Course ${courseId}`,
    );

    const certificateId = randomUUID();
    const qrValidationUrl = `https://verify.institute.com/cert/${certificateId}`;

    // Simulate generation delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Scaffold for Puppeteer PDF Generation
    /*
    const puppeteer = require('puppeteer');
    const fs = require('fs');
    const path = require('path');
    const QRCode = require('qrcode');

    // 1. Generate QR Code image data
    const qrCodeDataUrl = await QRCode.toDataURL(qrValidationUrl);

    // 2. Load HTML Template (e.g., from DB or filesystem)
    let htmlContent = `<html><body><h1>Certificate of Completion</h1><p>Student: ${studentId}</p><img src="${qrCodeDataUrl}" /></body></html>`;

    // 3. Launch Puppeteer to render HTML to PDF Buffer
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      landscape: true,
      printBackground: true,
    });
    
    await browser.close();

    // 4. Upload PDF Buffer to AWS S3 / Cloud Storage
    // const s3Url = await this.s3Service.upload(pdfBuffer, `certs/${certificateId}.pdf`);
    */

    this.logger.log(
      `[CERT ENGINE] Stamped QR Code pointing to: ${qrValidationUrl}`,
    );

    return {
      status: 'success',
      certificateId,
      downloadUrl: `https://mock-s3-bucket.s3.amazonaws.com/certs/${certificateId}.pdf`,
      validationUrl: qrValidationUrl,
    };
  }
}
