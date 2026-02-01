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

    // Get categories
    const biomarkers = await this.prisma.biomarker.findMany({
      where: { userId },
      select: { category: true },
    });
    const categoryMap = new Map<string, number>();
    for (const b of biomarkers) {
      const cat = b.category || 'Uncategorized';
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }
    const categories = [...categoryMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Recent readings
    const recentReadings = await this.prisma.biomarkerReading.findMany({
      where: { userId },
      orderBy: { readingDate: 'desc' },
      take: 10,
      include: { biomarker: { select: { displayName: true } } },
    });

    // Get recent readings and filter out-of-range in code
    const allRecent = await this.prisma.biomarkerReading.findMany({
      where: { userId },
      orderBy: { readingDate: 'desc' },
      take: 50,
      include: { biomarker: { select: { id: true, displayName: true } } },
    });
    const outOfRange = allRecent;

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
      categories,
      recent_readings: recentReadings.map((r) => ({
        biomarker_name: r.biomarker.displayName,
        value: Number(r.value),
        unit: r.unit,
        reading_date: r.readingDate,
        status: this.getStatus(Number(r.value), r.referenceMin ? Number(r.referenceMin) : null, r.referenceMax ? Number(r.referenceMax) : null),
      })),
      out_of_range: outOfRange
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
    };
  }

  private getStatus(value: number, min: number | null, max: number | null): string {
    if (min !== null && value < min) return 'low';
    if (max !== null && value > max) return 'high';
    return 'normal';
  }
}
