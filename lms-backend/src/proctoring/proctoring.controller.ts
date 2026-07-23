// @ts-nocheck
import { Controller, Post, Param, UseInterceptors, UploadedFile, UseGuards } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProctoringService } from './proctoring.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LockdownGuard } from './guards/lockdown.guard';

@Controller('api/v1/proctoring')
@UseGuards(JwtAuthGuard, LockdownGuard)
export class ProctoringController {
  constructor(private readonly proctoringService: ProctoringService) {}

  @Post('attempts/:id/analyze-frame')
  @UseInterceptors(FileInterceptor('frame'))
  async analyzeFrame(
    @Param('id') attemptId: string, 
    @UploadedFile() file: Express.Multer.File
  ) {
    // In production, validate file type, buffer, etc.
    return this.proctoringService.analyzeFrame(attemptId, file.buffer);
  }
}

