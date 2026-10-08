import { Module } from '@nestjs/common';
import {
  AssignmentController,
  AssignmentsPluralController,
} from './assignment.controller';
import { AssignmentService } from './assignment.service';

@Module({
  controllers: [AssignmentController, AssignmentsPluralController],
  providers: [AssignmentService],
  exports: [AssignmentService],
})
export class AssignmentModule {}
