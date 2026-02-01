import { Controller, Get, Delete, Param, Query, UseGuards, Request, ParseIntPipe, Res } from '@nestjs/common';
import { Response } from 'express';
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

  @Get(':id/file')
  async getFile(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const stream = await this.labReportsService.getFileStream(req.user.userId, id);
    res.set({ 'Content-Type': 'application/pdf' });
    stream.pipe(res);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
    @Query('deleteReadings') deleteReadings?: string,
  ) {
    return this.labReportsService.remove(req.user.userId, id, deleteReadings === 'true');
  }
}
