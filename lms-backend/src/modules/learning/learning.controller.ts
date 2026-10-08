// @ts-nocheck
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SpacedRepetitionService } from './spaced-repetition.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsInt, Max, Min } from 'class-validator';

export class ReviewCardDto {
  @IsInt()
  @Min(0)
  @Max(5)
  quality: number; // 0 = complete blackout, 5 = perfect recall
}

@ApiTags('Learning & Flashcards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/learning')
export class LearningController {
  constructor(
    private readonly spacedRepetitionService: SpacedRepetitionService,
  ) {}

  @Post('flashcards/:cardId/review')
  @ApiOperation({ summary: 'Submit an SM-2 recall rating for a flashcard' })
  @ApiResponse({
    status: 200,
    description: 'Card progress updated successfully.',
  })
  async reviewCard(
    @Req() req: any,
    @Param('cardId') cardId: string,
    @Body() dto: ReviewCardDto,
  ) {
    const userId = req.user.id;
    return this.spacedRepetitionService.processCardReview(
      userId,
      cardId,
      dto.quality,
    );
  }
}
