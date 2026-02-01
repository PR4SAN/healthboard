import { Controller, Get, Delete, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LabReportsService } from './lab-reports.service';

@Controller('lab-reports')
@UseGuards(JwtAuthGuard)
export class LabReportsController {
  constructor(private labReportsService: LabReportsService) {}

  @Get()
  findAll(@Request() req: { user: { userId: number } }) {
    return this.labReportsService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.labReportsService.findOne(req.user.userId, id);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.labReportsService.remove(req.user.userId, id);
  }
}
