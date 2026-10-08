import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Enterprise Community & Social Platform')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Get('home')
  @ApiOperation({ summary: 'Get aggregated community dashboard data' })
  async getCommunityHome(@Request() req: any) {
    return this.communityService.getCommunityHome(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('search')
  @ApiOperation({ summary: 'Global student & peer search' })
  async searchStudents(@Request() req: any, @Query('q') query: string) {
    return this.communityService.searchStudents(req.user.tenantId, query || '');
  }

  @Get('profile/:id')
  @ApiOperation({ summary: 'Get student academic profile' })
  async getStudentProfile(@Param('id') id: string) {
    return this.communityService.getStudentProfile(id);
  }

  @Post('connect')
  @ApiOperation({ summary: 'Send peer connection request' })
  async sendConnectionRequest(
    @Request() req: any,
    @Body('receiverId') receiverId: string,
  ) {
    return this.communityService.sendConnectionRequest(
      req.user.sub,
      receiverId,
    );
  }


  @Post('messages')
  @ApiOperation({ summary: 'Send direct 1-on-1 message' })
  async sendDirectMessage(
    @Request() req: any,
    @Body('receiverId') receiverId: string,
    @Body('content') content: string,
    @Body('attachmentUrl') attachmentUrl?: string,
  ) {
    return this.communityService.sendDirectMessage(
      req.user.sub,
      receiverId,
      content,
      attachmentUrl,
    );
  }

  @Get('messages/:receiverId')
  @ApiOperation({ summary: 'Get 1-on-1 direct chat history' })
  async getDirectMessages(
    @Request() req: any,
    @Param('receiverId') receiverId: string,
  ) {
    return this.communityService.getDirectMessages(req.user.sub, receiverId);
  }

  @Get('connections')
  @ApiOperation({ summary: 'Get list of active peer connections' })
  async getConnections(@Request() req: any) {
    return this.communityService.getConnections(req.user.sub);
  }

  @Get('connections/requests')
  @ApiOperation({ summary: 'Get pending incoming connection requests' })
  async getConnectionRequests(@Request() req: any) {
    return this.communityService.getConnectionRequests(req.user.sub);
  }

  @Post('connect/accept')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept connection request' })
  async acceptConnectionRequest(
    @Request() req: any,
    @Body('requestId') requestId: string,
  ) {
    return this.communityService.acceptConnectionRequest(requestId, req.user.sub);
  }

  @Get('groups')
  @ApiOperation({ summary: 'List all study groups for current tenant' })
  async getStudyGroups(@Request() req: any) {
    return this.communityService.getStudyGroups(req.user.tenantId);
  }

  @Post('groups')
  @ApiOperation({ summary: 'Create new collaborative study group' })
  async createStudyGroup(
    @Request() req: any,
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('category') category: string,
  ) {
    return this.communityService.createStudyGroup(
      req.user.tenantId,
      req.user.sub,
      title,
      description,
      category,
    );
  }

  @Post('groups/:id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Join a study group' })
  async joinStudyGroup(@Request() req: any, @Param('id') id: string) {
    return this.communityService.joinStudyGroup(id, req.user.sub);
  }

  @Get('groups/:id/members')
  @ApiOperation({ summary: 'Get members of a study group' })
  async getGroupMembers(@Param('id') id: string) {
    return this.communityService.getGroupMembers(id);
  }

  @Post('groups/:id/messages')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send message to study group (member only)' })
  async sendGroupMessage(
    @Request() req: any,
    @Param('id') groupId: string,
    @Body('content') content: string,
    @Body('attachmentUrl') attachmentUrl?: string,
  ) {
    return this.communityService.sendGroupMessage(
      req.user.sub,
      groupId,
      content,
      attachmentUrl,
    );
  }

  @Get('groups/:id/messages')
  @ApiOperation({ summary: 'Get message history of study group (member only)' })
  async getGroupMessages(@Request() req: any, @Param('id') groupId: string) {
    return this.communityService.getGroupMessages(groupId, req.user.sub);
  }

  @Post('audio-spaces')
  @ApiOperation({ summary: 'Host Twitter/X Spaces-style Live Audio Room' })
  async createLiveAudioSpace(
    @Request() req: any,
    @Body('title') title: string,
    @Body('hostName') hostName: string,
  ) {
    return this.communityService.createLiveAudioSpace(
      req.user.tenantId,
      req.user.sub,
      title,
      hostName,
    );
  }

  @Post('audio-spaces/:id/join')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Join Live Audio Room as listener' })
  async joinAudioSpace(@Param('id') id: string) {
    return this.communityService.joinAudioSpace(id);
  }

  @Post('debate')
  @ApiOperation({ summary: 'Create structured academic debate room' })
  async createDebateRoom(
    @Request() req: any,
    @Body('topic') topic: string,
    @Body('proSpeaker') proSpeaker: string,
    @Body('conSpeaker') conSpeaker: string,
  ) {
    return this.communityService.createDebateRoom(
      req.user.tenantId,
      topic,
      proSpeaker,
      conSpeaker,
    );
  }

  @Post('debate/:id/vote')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cast live vote in academic debate' })
  async voteDebate(@Param('id') id: string, @Body('side') side: 'PRO' | 'CON') {
    return this.communityService.voteDebate(id, side);
  }
}
