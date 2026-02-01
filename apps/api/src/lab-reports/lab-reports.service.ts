import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { Readable } from 'stream';

@Injectable()
export class LabReportsService {
  constructor(
    private prisma: PrismaService,
    private storage: StorageService,
  ) {}

  async findAll(userId: number) {
    return this.prisma.labReport.findMany({
      where: { userId },
      orderBy: { reportDate: 'desc' },
      include: { _count: { select: { readings: true } } },
    });
  }

  async findOne(userId: number, id: number) {
    const report = await this.prisma.labReport.findFirst({
      where: { id, userId },
      include: {
        readings: {
          include: { biomarker: { select: { displayName: true } } },
          orderBy: { sourceName: 'asc' },
        },
      },
    });
    if (!report) throw new NotFoundException('Lab report not found');
    return report;
  }

  async getFileStream(userId: number, id: number): Promise<Readable> {
    const report = await this.prisma.labReport.findFirst({
      where: { id, userId },
    });
    if (!report) throw new NotFoundException('Lab report not found');
    return this.storage.download(report.filePath);
  }

  async remove(userId: number, id: number, deleteReadings = false) {
    const report = await this.prisma.labReport.findFirst({
      where: { id, userId },
    });
    if (!report) throw new NotFoundException('Lab report not found');

    if (deleteReadings) {
      // Get biomarker IDs linked to this report's readings
      const readings = await this.prisma.biomarkerReading.findMany({
        where: { labReportId: id },
        select: { biomarkerId: true },
      });
      const biomarkerIds = [...new Set(readings.map(r => r.biomarkerId))];

      // Delete the readings
      await this.prisma.biomarkerReading.deleteMany({ where: { labReportId: id } });

      // Delete biomarkers that now have no readings left
      if (biomarkerIds.length > 0) {
        await this.prisma.biomarker.deleteMany({
          where: {
            id: { in: biomarkerIds },
            readings: { none: {} },
          },
        });
      }
    }

    // Delete file from R2
    try {
      await this.storage.delete(report.filePath);
    } catch { /* ignore storage deletion errors */ }

    await this.prisma.labReport.delete({ where: { id } });
    return { success: true };
  }
}
