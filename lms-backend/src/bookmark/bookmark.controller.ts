import {
  Controller,
  Get,
  Post,
  Body,
  Request,
  UseGuards,
  Query,
  Delete,
  Param,
} from '@nestjs/common';
import { BookmarkService } from './bookmark.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('bookmarks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookmarks')
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  @Post('toggle')
  @ApiOperation({ summary: 'Toggle a bookmark on/off for a resource' })
  async toggleBookmark(
    @Request() req: any,
    @Body() dto: { resourceType: string; resourceId: string },
  ) {
    const userId = req.user.sub || req.user.userId;
    return this.bookmarkService.toggleBookmark(
      userId,
      dto.resourceType,
      dto.resourceId,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all bookmarked resources' })
  async getBookmarks(
    @Request() req: any,
    @Query('resourceType') resourceType?: string,
  ) {
    const userId = req.user.sub || req.user.userId;
    return this.bookmarkService.getBookmarks(userId, resourceType);
  }

  @Get('check')
  @ApiOperation({ summary: 'Check if a specific resource is bookmarked' })
  async checkBookmark(
    @Request() req: any,
    @Query('resourceType') resourceType: string,
    @Query('resourceId') resourceId: string,
  ) {
    const userId = req.user.sub || req.user.userId;
    return this.bookmarkService.checkBookmark(userId, resourceType, resourceId);
  }
}
