import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExtractedBiomarker } from './llm-extraction.service';
import Fuse from 'fuse.js';

interface ProcessedBiomarker {
  id: number;
  display_name: string;
  is_new: boolean;
  reading: {
    id: number;
    value: number;
    unit: string | null;
    reading_date: Date;
  };
}

interface Suggestion {
  id: number;
  new_biomarker: { id: number; display_name: string };
  similar_to: { id: number; display_name: string };
  similarity_score: number;
}

@Injectable()
export class BiomarkerProcessingService {
  private readonly logger = new Logger(BiomarkerProcessingService.name);

  constructor(private prisma: PrismaService) {}

  async processExtracted(
    userId: number,
    extracted: ExtractedBiomarker[],
    labReportId: number,
    reportDate: Date,
  ): Promise<{ biomarkers: ProcessedBiomarker[]; suggestions: Suggestion[] }> {
    const existingBiomarkers = await this.prisma.biomarker.findMany({
      where: { userId },
    });

    const results: ProcessedBiomarker[] = [];
    const newBiomarkerIds: number[] = [];

    for (const item of extracted) {
      const value = parseFloat(item.value);
      if (isNaN(value)) continue;

      // Try exact match (case-insensitive) against display_name or original_names
      let biomarker = existingBiomarkers.find(
        (b) =>
          b.displayName.toLowerCase() === item.name.toLowerCase() ||
          (Array.isArray(b.originalNames) &&
            (b.originalNames as string[]).some(
              (n) => n.toLowerCase() === item.name.toLowerCase(),
            )),
      );

      let isNew = false;

      if (!biomarker) {
        // Create new biomarker
        biomarker = await this.prisma.biomarker.create({
          data: {
            userId,
            displayName: item.name,
            originalNames: [item.name],
            unit: item.unit || null,
          },
        });
        isNew = true;
        newBiomarkerIds.push(biomarker.id);
        existingBiomarkers.push(biomarker);
      }

      // Parse reference range
      const { min: refMin, max: refMax } = this.parseReferenceRange(item.reference_range);

      // Create reading
      const reading = await this.prisma.biomarkerReading.create({
        data: {
          userId,
          biomarkerId: biomarker.id,
          labReportId,
          value,
          unit: item.unit || null,
          referenceMin: refMin,
          referenceMax: refMax,
          readingDate: reportDate,
          sourceName: item.name,
        },
      });

      results.push({
        id: biomarker.id,
        display_name: biomarker.displayName,
        is_new: isNew,
        reading: {
          id: reading.id,
          value: Number(reading.value),
          unit: reading.unit,
          reading_date: reading.readingDate,
        },
      });
    }

    // Detect duplicates for new biomarkers
    const suggestions = await this.detectDuplicates(userId, newBiomarkerIds, existingBiomarkers);

    return { biomarkers: results, suggestions };
  }

  private async detectDuplicates(
    userId: number,
    newBiomarkerIds: number[],
    allBiomarkers: { id: number; displayName: string; originalNames: unknown }[],
  ): Promise<Suggestion[]> {
    if (newBiomarkerIds.length === 0) return [];

    const searchList = allBiomarkers
      .filter((b) => !newBiomarkerIds.includes(b.id))
      .flatMap((b) => {
        const names = [b.displayName, ...(Array.isArray(b.originalNames) ? (b.originalNames as string[]) : [])];
        return names.map((name) => ({
          name: name.toLowerCase(),
          biomarker_id: b.id,
          display_name: b.displayName,
        }));
      });

    if (searchList.length === 0) return [];

    const fuse = new Fuse(searchList, {
      keys: ['name'],
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2,
      ignoreLocation: true,
    });

    const suggestions: Suggestion[] = [];
    const newBiomarkers = allBiomarkers.filter((b) => newBiomarkerIds.includes(b.id));

    for (const newBm of newBiomarkers) {
      const results = fuse.search(newBm.displayName.toLowerCase());
      const match = results.find(
        (r) => r.item.biomarker_id !== newBm.id && (r.score ?? 1) < 0.4,
      );

      if (match) {
        // Check if suggestion already exists
        const existing = await this.prisma.duplicateSuggestion.findFirst({
          where: {
            userId,
            OR: [
              { biomarkerId1: newBm.id, biomarkerId2: match.item.biomarker_id },
              { biomarkerId1: match.item.biomarker_id, biomarkerId2: newBm.id },
            ],
          },
        });

        if (!existing) {
          const suggestion = await this.prisma.duplicateSuggestion.create({
            data: {
              userId,
              biomarkerId1: newBm.id,
              biomarkerId2: match.item.biomarker_id,
              similarityScore: 1 - (match.score ?? 0),
              status: 'pending',
            },
          });

          suggestions.push({
            id: suggestion.id,
            new_biomarker: { id: newBm.id, display_name: newBm.displayName },
            similar_to: { id: match.item.biomarker_id, display_name: match.item.display_name },
            similarity_score: Number(suggestion.similarityScore),
          });
        }
      }
    }

    return suggestions;
  }

  private parseReferenceRange(rangeStr: string | null): { min: number | null; max: number | null } {
    if (!rangeStr) return { min: null, max: null };

    const dashMatch = rangeStr.match(/([\d.]+)\s*[-–]\s*([\d.]+)/);
    if (dashMatch) {
      return { min: parseFloat(dashMatch[1]), max: parseFloat(dashMatch[2]) };
    }

    const lessThan = rangeStr.match(/<\s*([\d.]+)/);
    if (lessThan) {
      return { min: null, max: parseFloat(lessThan[1]) };
    }

    const greaterThan = rangeStr.match(/>\s*([\d.]+)/);
    if (greaterThan) {
      return { min: parseFloat(greaterThan[1]), max: null };
    }

    return { min: null, max: null };
  }
}
