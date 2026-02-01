import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingsService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: number,
    data: {
      biomarkerId: number;
      value: number;
      unit?: string;
      readingDate: string;
      referenceMin?: number;
      referenceMax?: number;
      notes?: string;
    },
  ) {
    // Verify biomarker belongs to user
    const biomarker = await this.prisma.biomarker.findFirst({
      where: { id: data.biomarkerId, userId },
    });
    if (!biomarker) throw new NotFoundException('Biomarker not found');

    return this.prisma.biomarkerReading.create({
      data: {
        userId,
        biomarkerId: data.biomarkerId,
        value: data.value,
        unit: data.unit || biomarker.unit,
        readingDate: new Date(data.readingDate),
        referenceMin: data.referenceMin ?? null,
        referenceMax: data.referenceMax ?? null,
        notes: data.notes ?? null,
      },
    });
  }

  async update(userId: number, id: number, data: { value?: number; unit?: string; notes?: string }) {
    const reading = await this.prisma.biomarkerReading.findFirst({ where: { id, userId } });
    if (!reading) throw new NotFoundException('Reading not found');

    return this.prisma.biomarkerReading.update({
      where: { id },
      data: {
        ...(data.value !== undefined && { value: data.value }),
        ...(data.unit !== undefined && { unit: data.unit }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
    });
  }

  async remove(userId: number, id: number) {
    const reading = await this.prisma.biomarkerReading.findFirst({ where: { id, userId } });
    if (!reading) throw new NotFoundException('Reading not found');
    await this.prisma.biomarkerReading.delete({ where: { id } });
    return { success: true };
  }
}
