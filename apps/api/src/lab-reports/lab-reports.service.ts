import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';

@Injectable()
export class LabReportsService {
  constructor(private prisma: PrismaService) {}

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

  async getFilePath(userId: number, id: number): Promise<string> {
    const report = await this.prisma.labReport.findFirst({
      where: { id, userId },
    });
    if (!report) throw new NotFoundException('Lab report not found');
    if (!fs.existsSync(report.filePath)) throw new NotFoundException('File not found');
    return report.filePath;
  }

  async remove(userId: number, id: number, deleteReadings = false) {
    const report = await this.prisma.labReport.findFirst({
      where: { id, userId },
    });
    if (!report) throw new NotFoundException('Lab report not found');

    if (deleteReadings) {
      await this.prisma.biomarkerReading.deleteMany({ where: { labReportId: id } });
    }

    // Delete file
    try {
      if (fs.existsSync(report.filePath)) {
        fs.unlinkSync(report.filePath);
      }
    } catch { /* ignore file deletion errors */ }

    await this.prisma.labReport.delete({ where: { id } });
    return { success: true };
  }
}
