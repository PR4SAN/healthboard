import { Controller, Get, Post, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SuggestionsService } from './suggestions.service';

@Controller('suggestions')
@UseGuards(JwtAuthGuard)
export class SuggestionsController {
  constructor(private suggestionsService: SuggestionsService) {}

  @Get()
  findAll(@Request() req: { user: { userId: number } }) {
    return this.suggestionsService.findAll(req.user.userId);
  }

  @Post(':id/dismiss')
  dismiss(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.suggestionsService.dismiss(req.user.userId, id);
  }
}
