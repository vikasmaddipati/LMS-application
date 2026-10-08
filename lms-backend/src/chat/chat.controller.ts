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
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Real-Time Messaging & Announcements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('conversations')
  @ApiOperation({
    summary:
      'Get list of conversations (individual students, entire class, groups)',
  })
  async getConversations(@Request() req: any) {
    return this.chatService.getConversations(
      req.user.tenantId,
      req.user.sub || req.user.userId,
    );
  }

  @Get(':conversationId')
  @ApiOperation({ summary: 'Get messages for a conversation channel' })
  async getMessages(
    @Request() req: any,
    @Param('conversationId') conversationId: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.chatService.getMessages(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      conversationId,
      cursor,
    );
  }

  @Post('send')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send real-time message with optional attachments' })
  async sendMessage(
    @Request() req: any,
    @Body()
    dto: {
      recipientId?: string;
      conversationId?: string;
      targetType?: 'INDIVIDUAL' | 'ENTIRE_CLASS' | 'GROUP';
      content: string;
      attachmentUrl?: string;
      attachmentName?: string;
      replyToId?: string;
    },
  ) {
    return this.chatService.sendMessage(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      dto,
    );
  }

  @Post('announcement')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create & broadcast announcement to entire class or group',
  })
  async createAnnouncement(
    @Request() req: any,
    @Body()
    dto: {
      title: string;
      content: string;
      targetGroup?: string;
      isUrgent?: boolean;
    },
  ) {
    return this.chatService.createAnnouncement(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      dto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a message' })
  async deleteMessage(@Request() req: any, @Param('id') id: string) {
    return this.chatService.deleteMessage(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark message as read' })
  async markAsRead(@Request() req: any, @Param('id') id: string) {
    return this.chatService.markAsRead(
      req.user.tenantId,
      req.user.sub || req.user.userId,
      id,
    );
  }
}
