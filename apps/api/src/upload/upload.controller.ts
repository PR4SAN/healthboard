import {
  Controller, Post, UseGuards, Request, UseInterceptors,
  UploadedFile, Body, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private uploadService: UploadService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: (_req, file, cb) => {
        if (file.mimetype !== 'application/pdf') {
          cb(new BadRequestException('Only PDF files are allowed'), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { report_date: string; lab_name?: string },
    @Request() req: { user: { userId: number } },
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    if (!body.report_date) {
      throw new BadRequestException('report_date is required');
    }

    return this.uploadService.processUpload(
      req.user.userId,
      file,
      new Date(body.report_date),
      body.lab_name,
    );
  }
}
