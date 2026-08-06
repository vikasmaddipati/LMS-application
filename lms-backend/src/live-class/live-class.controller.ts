import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Live Classes & Virtual Classroom')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('live-class')
export class LiveClassController {
  constructor(private readonly liveClassService: LiveClassService) {}

  @Post('token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate LiveKit Virtual Classroom signed JWT token' })
  async generateToken(
    @Request() req: any,
    @Body('roomName') roomName: string,
    @Body('userName') userName?: string,
  ) {
    return this.liveClassService.generateRoomToken(
      roomName || 'lms-room-1',
      req.user.sub || req.user.userId,
      req.user.role || 'INSTRUCTOR',
      userName,
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Teacher creates and schedules a new Live Class' })
  async createLiveClass(
    @Request() req: any,
    @Body()
    dto: {
      title: string;
      courseId: string;
      batchId?: string;
      description?: string;
      provider?: string;
      scheduledAt?: string;
    },
  ) {
    return this.liveClassService.createLiveClass(req.user.tenantId, req.user.sub, dto);
  }

  @Patch(':id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Teacher starts a Live Class (Publishes LiveClassStartedEvent)' })
  async startLiveClassById(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.startLiveClassById(req.user.tenantId, req.user.sub, id);
  }

  @Patch(':id/end')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Teacher ends a Live Class (Publishes LiveClassEndedEvent)' })
  async endLiveClassById(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.endLiveClassById(req.user.tenantId, req.user.sub, id);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get enrolled active LIVE NOW and upcoming scheduled classes for student' })
  async getMyLiveClasses(@Request() req: any) {
    return this.liveClassService.getMyLiveClasses(req.user.tenantId, req.user.sub || req.user.userId, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Live Class details by ID' })
  async getLiveClassById(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.getLiveClassById(req.user.tenantId, id);
  }

  @Post(':id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Student joins Live Class (Validates enrollment & generates LiveKit Access Token)' })
  async joinLiveClass(@Request() req: any, @Param('id') id: string) {
    return this.liveClassService.joinLiveClass(req.user.tenantId, req.user.sub, id, req.user.role);
  }
}

// Controller mapping for plural route alias /live-classes/my
@ApiTags('Live Classes & Virtual Classroom')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('live-classes')
export class LiveClassesPluralController {
  constructor(private readonly liveClassService: LiveClassService) {}

  @Get('my')
  @ApiOperation({ summary: 'Get enrolled active LIVE NOW and upcoming scheduled classes for student' })
  async getMyLiveClasses(@Request() req: any) {
    return this.liveClassService.getMyLiveClasses(req.user.tenantId, req.user.sub || req.user.userId, req.user.role);
  }
}
