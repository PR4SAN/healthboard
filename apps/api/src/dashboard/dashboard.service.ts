import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getSummary(userId: number) {
    const [totalBiomarkers, totalReadings, totalReports, pendingSuggestions] = await Promise.all([
      this.prisma.biomarker.count({ where: { userId } }),
      this.prisma.biomarkerReading.count({ where: { userId } }),
      this.prisma.labReport.count({ where: { userId } }),
      this.prisma.duplicateSuggestion.count({ where: { userId, status: 'pending' } }),
    ]);

    // Recent readings
    const recentReadings = await this.prisma.biomarkerReading.findMany({
      where: { userId },
      orderBy: { readingDate: 'desc' },
      take: 10,
      include: { biomarker: { select: { id: true, displayName: true } } },
    });

    // Get recent readings and filter out-of-range
    const allRecent = await this.prisma.biomarkerReading.findMany({
      where: { userId },
      orderBy: { readingDate: 'desc' },
      take: 50,
      include: { biomarker: { select: { id: true, displayName: true } } },
    });

    // Health score: for each biomarker, take the latest reading and check range
    const latestByBiomarker = new Map<number, (typeof allRecent)[0]>();
    for (const r of allRecent) {
      if (!latestByBiomarker.has(r.biomarkerId)) {
        latestByBiomarker.set(r.biomarkerId, r);
      }
    }
    let normalCount = 0;
    let outOfRangeCount = 0;
    for (const r of latestByBiomarker.values()) {
      const val = Number(r.value);
      const min = r.referenceMin ? Number(r.referenceMin) : null;
      const max = r.referenceMax ? Number(r.referenceMax) : null;
      if ((min !== null && val < min) || (max !== null && val > max)) {
        outOfRangeCount++;
      } else {
        normalCount++;
      }
    }

    // Get last upload date
    const lastReport = await this.prisma.labReport.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      total_biomarkers: totalBiomarkers,
      total_readings: totalReadings,
      total_reports: totalReports,
      last_upload_date: lastReport?.createdAt || null,
      pending_suggestions: pendingSuggestions,
      recent_readings: recentReadings.map((r) => ({
        biomarker_id: r.biomarker.id,
        biomarker_name: r.biomarker.displayName,
        value: Number(r.value),
        unit: r.unit,
        reading_date: r.readingDate,
        status: this.getStatus(Number(r.value), r.referenceMin ? Number(r.referenceMin) : null, r.referenceMax ? Number(r.referenceMax) : null),
      })),
      out_of_range: allRecent
        .filter((r) => {
          const val = Number(r.value);
          const min = r.referenceMin ? Number(r.referenceMin) : null;
          const max = r.referenceMax ? Number(r.referenceMax) : null;
          return (min !== null && val < min) || (max !== null && val > max);
        })
        .map((r) => ({
          biomarker_id: r.biomarker.id,
          biomarker_name: r.biomarker.displayName,
          value: Number(r.value),
          unit: r.unit,
          reference_min: r.referenceMin ? Number(r.referenceMin) : null,
          reference_max: r.referenceMax ? Number(r.referenceMax) : null,
          reading_date: r.readingDate,
        })),
      health_score: {
        normal_count: normalCount,
        out_of_range_count: outOfRangeCount,
        total_latest_readings: normalCount + outOfRangeCount,
      },
    };
  }

  private getStatus(value: number, min: number | null, max: number | null): string {
    if (min !== null && value < min) return 'low';
    if (max !== null && value > max) return 'high';
    return 'normal';
  }
}
