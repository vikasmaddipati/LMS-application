import { Module } from '@nestjs/common';
import { ExamController } from './exam.controller';
import { ExamService } from './exam.service';
import { GradingWorker } from './workers/grading.worker';

@Module({
  controllers: [ExamController],
  providers: [ExamService, GradingWorker],
})
export class ExamModule {}
