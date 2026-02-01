import { Controller, Post, Put, Delete, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReadingsService } from './readings.service';

@Controller('readings')
@UseGuards(JwtAuthGuard)
export class ReadingsController {
  constructor(private readingsService: ReadingsService) {}

  @Post()
  create(
    @Request() req: { user: { userId: number } },
    @Body() body: {
      biomarkerId: number;
      value: number;
      unit?: string;
      readingDate: string;
      referenceMin?: number;
      referenceMax?: number;
      notes?: string;
    },
  ) {
    return this.readingsService.create(req.user.userId, body);
  }

  @Put(':id')
  update(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { value?: number; unit?: string; notes?: string },
  ) {
    return this.readingsService.update(req.user.userId, id, body);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.readingsService.remove(req.user.userId, id);
  }
}
