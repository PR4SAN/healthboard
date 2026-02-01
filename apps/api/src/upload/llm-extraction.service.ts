import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs';

export interface ExtractedBiomarker {
  name: string;
  value: string;
  unit: string;
  reference_range: string | null;
}

@Injectable()
export class LlmExtractionService {
  private readonly logger = new Logger(LlmExtractionService.name);
  private genAI: GoogleGenerativeAI;

  constructor(private config: ConfigService) {
    const apiKey = this.config.get('GEMINI_API_KEY', '');
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async extractFromPdf(filePath: string): Promise<ExtractedBiomarker[]> {
    const pdfBuffer = fs.readFileSync(filePath);
    const base64Pdf = pdfBuffer.toString('base64');

    const model = this.genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
    });

    const prompt = `You are a medical lab report parser. Extract all biomarkers/lab values from this lab report PDF.

For each biomarker found, extract:
- name: The exact name as it appears in the report
- value: The numeric value (just the number)
- unit: The unit of measurement
- reference_range: The reference/normal range if provided (as a string like "4.0-10.0" or "< 100" or "> 60")

IMPORTANT RULES:
1. Extract the name EXACTLY as it appears in the report (preserve original casing and formatting)
2. Only extract items that have numeric values
3. If a value has a flag like "H" (high) or "L" (low), don't include the flag in the value
4. If reference range has gender-specific values, extract the first one
5. Return ONLY valid JSON, no other text

Return a JSON array in this exact format:
[
  {
    "name": "Hemoglobin",
    "value": "14.2",
    "unit": "g/dL",
    "reference_range": "12.0-17.5"
  }
]

If no biomarkers are found, return an empty array: []`;

    try {
      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: base64Pdf,
          },
        },
      ]);

      const text = result.response.text();
      this.logger.debug(`Gemini response: ${text.substring(0, 200)}...`);

      // Parse JSON from response (handle markdown code blocks)
      let jsonStr = text;
      if (text.includes('```')) {
        jsonStr = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      }

      const parsed = JSON.parse(jsonStr.trim());
      if (!Array.isArray(parsed)) {
        this.logger.warn('Gemini returned non-array response');
        return [];
      }

      return parsed;
    } catch (error) {
      this.logger.error('Gemini extraction failed', error);
      throw new Error('Failed to extract biomarkers from PDF');
    }
  }
}
