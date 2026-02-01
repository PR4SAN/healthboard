import { Controller, Get, Put, Delete, Post, Param, Body, Query, Res, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BiomarkersService } from './biomarkers.service';

@Controller('biomarkers')
@UseGuards(JwtAuthGuard)
export class BiomarkersController {
  constructor(private biomarkersService: BiomarkersService) {}

  @Get('export')
  async exportCsv(
    @Request() req: { user: { userId: number } },
    @Query('format') format: string,
    @Res() res: Response,
  ) {
    const csv = await this.biomarkersService.exportCsv(req.user.userId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=biomarkers-export.csv');
    res.send(csv);
  }

  @Get()
  findAll(@Request() req: { user: { userId: number } }) {
    return this.biomarkersService.findAll(req.user.userId);
  }

  @Get(':id')
  findOne(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.biomarkersService.findOne(req.user.userId, id);
  }

  @Put(':id')
  update(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { displayName?: string; category?: string; description?: string },
  ) {
    return this.biomarkersService.update(req.user.userId, id, body);
  }

  @Delete()
  removeAll(@Request() req: { user: { userId: number } }) {
    return this.biomarkersService.removeAll(req.user.userId);
  }

  @Delete(':id')
  remove(
    @Request() req: { user: { userId: number } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.biomarkersService.remove(req.user.userId, id);
  }

  @Post('merge')
  merge(
    @Request() req: { user: { userId: number } },
    @Body() body: { source_biomarker_ids: number[]; target_biomarker_id: number; new_display_name: string },
  ) {
    return this.biomarkersService.merge(
      req.user.userId,
      body.source_biomarker_ids,
      body.target_biomarker_id,
      body.new_display_name,
    );
  }
}
