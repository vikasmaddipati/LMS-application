import { Controller, Post, Get, Body, Param, Req, UseGuards } from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/v1/community')
@UseGuards(JwtAuthGuard)
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post('channels')
  async createChannel(@Body() body: any, @Req() req: any) {
    const tenantId = req.user.tenantId; // from JWT payload
    // Basic array of userIds
    return this.communityService.createChannel(tenantId, body.name, body.type, body.isPrivate, body.memberIds);
  }

  @Get('channels/:id/messages')
  async getMessages(@Param('id') channelId: string) {
    return this.communityService.getChannelMessages(channelId);
  }
}
