import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WebinarService } from './webinar.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Webinars')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller(['webinars', 'webinar'])
export class WebinarController {
  constructor(private readonly webinarService: WebinarService) {}

  // ── CRUD ───────────────────────────────────────────────────────────────

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new webinar (Admin/Instructor only)' })
  async create(@Request() req: any, @Body() dto: any) {
    return this.webinarService.createWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      dto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all webinars for the tenant' })
  async list(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.webinarService.listWebinars(req.user.tenantId, req.user.role, {
      status,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
      search,
    });
  }

  @Get('browse')
  @ApiOperation({ summary: 'Browse available webinars (student-facing)' })
  async browse(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.webinarService.browseWebinars(req.user.tenantId, {
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
      search,
    });
  }

  @Get('my')
  @ApiOperation({ summary: 'Get registered webinars for the current student' })
  async getMyWebinars(@Request() req: any) {
    return this.webinarService.getMyWebinars(
      req.user.tenantId,
      req.user.sub || req.user.userId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get webinar details by ID' })
  async getById(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.getWebinar(req.user.tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update webinar (Admin/Instructor only)' })
  async update(@Request() req: any, @Param('id') id: string, @Body() dto: any) {
    return this.webinarService.updateWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      dto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete webinar (Admin/Instructor only)' })
  async delete(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.deleteWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  // ── STATUS TRANSITIONS ─────────────────────────────────────────────────

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a webinar' })
  async cancel(
    @Request() req: any,
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.webinarService.cancelWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      reason,
    );
  }

  @Post(':id/reschedule')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reschedule a webinar' })
  async reschedule(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: any,
  ) {
    return this.webinarService.rescheduleWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      dto,
    );
  }

  @Post(':id/duplicate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Duplicate a webinar' })
  async duplicate(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.duplicateWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  @Post(':id/open-registration')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Open registration for webinar' })
  async openRegistration(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.openRegistration(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start a webinar (go live)' })
  async start(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.startWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  @Post(':id/token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Generate LiveKit token for webinar broadcast or viewing',
  })
  async generateToken(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.generateWebinarToken(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  @Post(':id/end')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'End a webinar' })
  async end(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.endWebinar(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
    );
  }

  // ── REGISTRATION ───────────────────────────────────────────────────────

  @Post(':id/register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register for a webinar (Student)' })
  async register(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.registerParticipant(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }

  @Delete(':id/register')
  @ApiOperation({ summary: 'Cancel registration for a webinar' })
  async cancelRegistration(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.cancelRegistration(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }

  @Get(':id/registrations')
  @ApiOperation({
    summary: 'View registrations for a webinar (Admin/Instructor)',
  })
  async getRegistrations(
    @Request() req: any,
    @Param('id') id: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.webinarService.getRegistrations(
      req.user.tenantId,
      req.user.role,
      id,
      { status, search, page: page ? +page : 1, limit: limit ? +limit : 20 },
    );
  }

  // ── PRESENTERS ─────────────────────────────────────────────────────────

  @Post(':id/presenters')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a presenter to webinar' })
  async addPresenter(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: { userId: string; role?: string },
  ) {
    return this.webinarService.addPresenter(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      dto.userId,
      dto.role,
    );
  }

  @Delete(':id/presenters/:userId')
  @ApiOperation({ summary: 'Remove a presenter from webinar' })
  async removePresenter(
    @Request() req: any,
    @Param('id') id: string,
    @Param('userId') presenterUserId: string,
  ) {
    return this.webinarService.removePresenter(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      presenterUserId,
    );
  }

  // ── ATTENDANCE ─────────────────────────────────────────────────────────

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record participant join (attendance)' })
  async recordJoin(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.recordJoin(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }

  @Post(':id/leave')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record participant leave (attendance)' })
  async recordLeave(@Request() req: any, @Param('id') id: string) {
    return this.webinarService.recordLeave(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }

  // ── RECORDING ──────────────────────────────────────────────────────────

  @Post(':id/recording')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Set recording URL for a webinar' })
  async setRecording(
    @Request() req: any,
    @Param('id') id: string,
    @Body('recordingUrl') recordingUrl: string,
  ) {
    return this.webinarService.setRecordingUrl(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      req.user.role,
      id,
      recordingUrl,
    );
  }
}
