import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { MentorshipService } from './mentorship.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller(['mentorship', 'v1/mentorship', 'api/v1/mentorship'])
@UseGuards(JwtAuthGuard, RolesGuard)
export class MentorshipController {
  constructor(private readonly mentorshipService: MentorshipService) {}

  @Get('experts')
  async getExperts(@Req() req: any) {
    return this.mentorshipService.getExperts(req.user.tenantId);
  }

  @Get('experts/:id/slots')
  async getExpertSlots(@Param('id') id: string) {
    return this.mentorshipService.getExpertSlots(id);
  }

  @Post('slots')
  @Roles(Role.INSTRUCTOR, Role.TEACHER, Role.ADMIN, Role.SUPER_ADMIN)
  async createSlot(
    @Req() req: any,
    @Body() body: { startTime: string; endTime: string },
  ) {
    const userId = req.user.sub || req.user.id;
    return this.mentorshipService.createSlot(
      userId,
      new Date(body.startTime),
      new Date(body.endTime),
    );
  }

  @Get('my-slots')
  @Roles(Role.INSTRUCTOR, Role.TEACHER, Role.ADMIN, Role.SUPER_ADMIN)
  async getMySlots(@Req() req: any) {
    const userId = req.user.sub || req.user.id;
    return this.mentorshipService.getMySlots(userId);
  }

  @Post('book/:slotId')
  @Roles(Role.STUDENT, Role.PARENT)
  async bookSlot(
    @Req() req: any,
    @Param('slotId') slotId: string,
    @Body() body: { studentNotes?: string } = {},
  ) {
    const userId = req.user.sub || req.user.id;
    return this.mentorshipService.bookSlot(
      userId,
      slotId,
      body?.studentNotes,
    );
  }

  @Get('instructor-bookings')
  @Roles(Role.INSTRUCTOR, Role.TEACHER, Role.ADMIN, Role.SUPER_ADMIN)
  async getInstructorBookings(@Req() req: any) {
    const userId = req.user.sub || req.user.id;
    return this.mentorshipService.getBookingsForMentor(userId);
  }

  @Get('student-bookings')
  @Roles(Role.STUDENT, Role.PARENT)
  async getStudentBookings(@Req() req: any) {
    const userId = req.user.sub || req.user.id;
    return this.mentorshipService.getBookingsForStudent(userId);
  }
}
