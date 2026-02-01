import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SuggestionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number) {
    const suggestions = await this.prisma.duplicateSuggestion.findMany({
      where: { userId, status: 'pending' },
      include: {
        biomarker1: { select: { id: true, displayName: true, unit: true } },
        biomarker2: { select: { id: true, displayName: true, unit: true } },
      },
      orderBy: { similarityScore: 'desc' },
    });

    return suggestions.map((s) => ({
      id: s.id,
      biomarker_1: { id: s.biomarker1.id, display_name: s.biomarker1.displayName, unit: s.biomarker1.unit },
      biomarker_2: { id: s.biomarker2.id, display_name: s.biomarker2.displayName, unit: s.biomarker2.unit },
      similarity_score: s.similarityScore ? Number(s.similarityScore) : null,
      status: s.status,
    }));
  }

  async dismiss(userId: number, id: number) {
    const suggestion = await this.prisma.duplicateSuggestion.findFirst({
      where: { id, userId },
    });
    if (!suggestion) throw new NotFoundException('Suggestion not found');

    await this.prisma.duplicateSuggestion.update({
      where: { id },
      data: { status: 'dismissed', resolvedAt: new Date() },
    });

    return { success: true };
  }
}
