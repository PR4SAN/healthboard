import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { LlmExtractionService } from './llm-extraction.service';
import { BiomarkerProcessingService } from './biomarker-processing.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [UploadController],
  providers: [UploadService, LlmExtractionService, BiomarkerProcessingService],
  exports: [BiomarkerProcessingService],
})
export class UploadModule {}
