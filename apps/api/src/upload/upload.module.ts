import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { LlmExtractionService } from './llm-extraction.service';
import { BiomarkerProcessingService } from './biomarker-processing.service';

@Module({
  controllers: [UploadController],
  providers: [UploadService, LlmExtractionService, BiomarkerProcessingService],
  exports: [BiomarkerProcessingService],
})
export class UploadModule {}
