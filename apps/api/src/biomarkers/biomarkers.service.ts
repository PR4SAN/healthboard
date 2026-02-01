import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BiomarkerProcessingService } from '../upload/biomarker-processing.service';

@Injectable()
export class BiomarkersService {
  constructor(
    private prisma: PrismaService,
    private biomarkerProcessing: BiomarkerProcessingService,
  ) {}

  async findAll(userId: number) {
    const biomarkers = await this.prisma.biomarker.findMany({
      where: { userId },
      orderBy: [{ category: 'asc' }, { displayName: 'asc' }],
      include: {
        readings: {
          orderBy: { readingDate: 'desc' },
          take: 1,
        },
        _count: { select: { readings: true } },
      },
    });

    return biomarkers.map((b) => ({
      id: b.id,
      display_name: b.displayName,
      original_names: b.originalNames,
      category: b.category,
      unit: b.unit,
      description: b.description,
      reading_count: b._count.readings,
      latest_reading: b.readings[0]
        ? {
            value: Number(b.readings[0].value),
            unit: b.readings[0].unit,
            date: b.readings[0].readingDate,
            reference_min: b.readings[0].referenceMin ? Number(b.readings[0].referenceMin) : null,
            reference_max: b.readings[0].referenceMax ? Number(b.readings[0].referenceMax) : null,
          }
        : null,
    }));
  }

  async findOne(userId: number, id: number) {
    const biomarker = await this.prisma.biomarker.findFirst({
      where: { id, userId },
    });
    if (!biomarker) throw new NotFoundException('Biomarker not found');

    const readings = await this.prisma.biomarkerReading.findMany({
      where: { biomarkerId: id, userId },
      orderBy: { readingDate: 'desc' },
      include: {
        labReport: { select: { id: true, labName: true } },
      },
    });

    const values = readings.map((r) => Number(r.value));
    const previous = readings[1];

    const stats = values.length > 0 ? {
      latest_value: values[0],
      previous_value: values[1] ?? null,
      change_percent: previous
        ? ((values[0] - Number(previous.value)) / Number(previous.value)) * 100
        : null,
      trend: previous
        ? values[0] > Number(previous.value)
          ? 'up'
          : values[0] < Number(previous.value)
            ? 'down'
            : 'stable'
        : null,
      min_value: Math.min(...values),
      max_value: Math.max(...values),
      avg_value: values.reduce((a, b) => a + b, 0) / values.length,
      total_readings: values.length,
    } : {
      latest_value: null, previous_value: null, change_percent: null,
      trend: null, min_value: null, max_value: null, avg_value: null, total_readings: 0,
    };

    return {
      biomarker: {
        id: biomarker.id,
        display_name: biomarker.displayName,
        original_names: biomarker.originalNames,
        category: biomarker.category,
        unit: biomarker.unit,
        description: biomarker.description,
      },
      readings: readings.map((r) => ({
        id: r.id,
        value: Number(r.value),
        unit: r.unit,
        reference_min: r.referenceMin ? Number(r.referenceMin) : null,
        reference_max: r.referenceMax ? Number(r.referenceMax) : null,
        reading_date: r.readingDate,
        source_name: r.sourceName,
        notes: r.notes,
        lab_report: r.labReport,
      })),
      stats,
    };
  }

  async update(userId: number, id: number, data: { displayName?: string; category?: string; description?: string }) {
    const biomarker = await this.prisma.biomarker.findFirst({ where: { id, userId } });
    if (!biomarker) throw new NotFoundException('Biomarker not found');

    return this.prisma.biomarker.update({
      where: { id },
      data: {
        ...(data.displayName && { displayName: data.displayName }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.description !== undefined && { description: data.description }),
      },
    });
  }

  async removeAll(userId: number) {
    await this.prisma.biomarker.deleteMany({ where: { userId } });
    return { success: true };
  }

  async remove(userId: number, id: number) {
    const biomarker = await this.prisma.biomarker.findFirst({ where: { id, userId } });
    if (!biomarker) throw new NotFoundException('Biomarker not found');
    await this.prisma.biomarker.delete({ where: { id } });
    return { success: true };
  }

  async merge(
    userId: number,
    sourceBiomarkerIds: number[],
    targetBiomarkerId: number,
    newDisplayName: string,
  ) {
    const result = await this.prisma.$transaction(async (tx) => {
      const allIds = [...new Set([...sourceBiomarkerIds, targetBiomarkerId])];
      const biomarkers = await tx.biomarker.findMany({
        where: { id: { in: allIds }, userId },
      });

      if (biomarkers.length !== allIds.length) {
        throw new NotFoundException('One or more biomarkers not found');
      }

      const target = biomarkers.find((b) => b.id === targetBiomarkerId)!;
      const sources = biomarkers.filter((b) => sourceBiomarkerIds.includes(b.id) && b.id !== targetBiomarkerId);

      // Collect all original names
      const allNames: string[] = [];
      for (const b of [target, ...sources]) {
        const names = Array.isArray(b.originalNames) ? (b.originalNames as string[]) : [];
        allNames.push(b.displayName, ...names);
      }
      const uniqueNames = [...new Set(allNames.map((n) => n.toLowerCase()))]
        .map((lower) => allNames.find((n) => n.toLowerCase() === lower)!);

      // Update target
      await tx.biomarker.update({
        where: { id: targetBiomarkerId },
        data: {
          displayName: newDisplayName,
          originalNames: uniqueNames,
        },
      });

      // Move readings from sources to target
      const sourceIds = sources.map((s) => s.id);
      if (sourceIds.length > 0) {
        await tx.biomarkerReading.updateMany({
          where: { biomarkerId: { in: sourceIds } },
          data: { biomarkerId: targetBiomarkerId },
        });

        // Delete source biomarkers
        await tx.biomarker.deleteMany({
          where: { id: { in: sourceIds } },
        });

        // Clean up suggestions
        await tx.duplicateSuggestion.deleteMany({
          where: {
            OR: [
              { biomarkerId1: { in: sourceIds } },
              { biomarkerId2: { in: sourceIds } },
            ],
          },
        });
      }

      const readingCount = await tx.biomarkerReading.count({
        where: { biomarkerId: targetBiomarkerId },
      });

      return {
        success: true,
        data: {
          merged_biomarker: {
            id: targetBiomarkerId,
            display_name: newDisplayName,
            original_names: uniqueNames,
            total_readings: readingCount,
          },
        },
      };
    });

    // Re-detect duplicates for the merged biomarker
    const allBiomarkers = await this.prisma.biomarker.findMany({
      where: { userId },
      select: { id: true, displayName: true, originalNames: true },
    });
    await this.biomarkerProcessing.detectDuplicates(
      userId,
      [targetBiomarkerId],
      allBiomarkers,
    );

    return result;
  }

  async exportCsv(userId: number): Promise<string> {
    const biomarkers = await this.prisma.biomarker.findMany({
      where: { userId },
      orderBy: [{ category: 'asc' }, { displayName: 'asc' }],
      include: {
        readings: {
          orderBy: { readingDate: 'desc' },
        },
      },
    });

    const rows: string[] = [];
    rows.push('Biomarker,Category,Unit,Reading Date,Value,Reference Min,Reference Max,Status');

    for (const bm of biomarkers) {
      if (bm.readings.length === 0) {
        rows.push(`"${this.escapeCsv(bm.displayName)}","${this.escapeCsv(bm.category || '')}","${this.escapeCsv(bm.unit || '')}","","","","",""`);
      }
      for (const r of bm.readings) {
        const val = Number(r.value);
        const refMin = r.referenceMin ? Number(r.referenceMin) : '';
        const refMax = r.referenceMax ? Number(r.referenceMax) : '';
        let status = '';
        if (r.referenceMin && val < Number(r.referenceMin)) status = 'Low';
        else if (r.referenceMax && val > Number(r.referenceMax)) status = 'High';
        else if (r.referenceMin || r.referenceMax) status = 'Normal';

        rows.push(
          `"${this.escapeCsv(bm.displayName)}","${this.escapeCsv(bm.category || '')}","${this.escapeCsv(r.unit || bm.unit || '')}","${r.readingDate.toISOString().split('T')[0]}",${val},"${refMin}","${refMax}","${status}"`,
        );
      }
    }

    return rows.join('\n');
  }

  private escapeCsv(str: string): string {
    return str.replace(/"/g, '""');
  }
}
