import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LlmExtractionService } from './llm-extraction.service';
import { BiomarkerProcessingService } from './biomarker-processing.service';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(
    private prisma: PrismaService,
    private llmExtraction: LlmExtractionService,
    private biomarkerProcessing: BiomarkerProcessingService,
    private storage: StorageService,
  ) {}

  async processUpload(
    userId: number,
    file: Express.Multer.File,
    reportDate: Date,
    labName?: string,
  ) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const r2Key = `uploads/${userId}/${uniqueSuffix}.pdf`;

    // Upload to R2
    await this.storage.upload(r2Key, file.buffer, file.mimetype);

    // Create lab report record
    const labReport = await this.prisma.labReport.create({
      data: {
        userId,
        reportDate,
        labName: labName || null,
        filePath: r2Key,
        originalFilename: file.originalname,
        processingStatus: 'processing',
      },
    });

    try {
      // Extract biomarkers from PDF using Gemini
      const extracted = await this.llmExtraction.extractFromPdf(file.buffer);
      this.logger.log(`Extracted ${extracted.length} biomarkers from ${file.originalname}`);

      // Process extracted biomarkers (match or create)
      const results = await this.biomarkerProcessing.processExtracted(
        userId,
        extracted,
        labReport.id,
        reportDate,
      );

      // Update lab report status
      await this.prisma.labReport.update({
        where: { id: labReport.id },
        data: { processingStatus: 'completed' },
      });

      return {
        success: true,
        data: {
          lab_report: {
            id: labReport.id,
            report_date: labReport.reportDate,
            lab_name: labReport.labName,
            original_filename: labReport.originalFilename,
            processing_status: 'completed',
          },
          extracted_biomarkers: results.biomarkers,
          suggestions: results.suggestions,
        },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Processing failed for report ${labReport.id}: ${message}`);

      await this.prisma.labReport.update({
        where: { id: labReport.id },
        data: {
          processingStatus: 'failed',
          processingError: message,
        },
      });

      throw error;
    }
  }
}
