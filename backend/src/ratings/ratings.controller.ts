import { Controller, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';
import { IsInt, Min, Max } from 'class-validator';

class SubmitRatingDto {
  @IsInt()
  @Min(1)
  @Max(5)
  value: number;
}

@Controller('ratings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post('stores/:storeId')
  @Roles(UserRole.USER)
  submitRating(
    @Request() req,
    @Param('storeId') storeId: string,
    @Body() dto: SubmitRatingDto,
  ) {
    return this.ratingsService.submitRating(req.user.id, storeId, dto.value);
  }
}
