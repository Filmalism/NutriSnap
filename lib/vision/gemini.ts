import { GoogleGenerativeAI } from '@google/generative-ai'
import type { IVisionService, VisionAnalysisResult } from './types'

const PROMPT = `You are a nutrition expert analyzing a food photo.
Identify the food and estimate its nutritional content for a standard single serving.

Return ONLY a valid JSON object — no markdown, no explanation:
{
  "name": "ชื่ออาหารเป็นภาษาไทย",
  "calories": <integer>,
  "protein": <grams as number>,
  "carbs": <grams as number>,
  "fat": <grams as number>,
  "serving": "ขนาดเสิร์ฟ เช่น 1 จาน (250g)",
  "confidence": <0.0 to 1.0>
}

If the image contains no food, return confidence 0 and name "ไม่พบอาหารในภาพ".`

const SUPPORTED_MIME_TYPES = new Set([
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
])

function extractJson(text: string): Record<string, unknown> {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('No JSON found in Gemini response')
  return JSON.parse(match[0]) as Record<string, unknown>
}

export class GeminiVisionService implements IVisionService {
  private model

  constructor(apiKey: string, modelId = 'gemini-2.5-flash') {
    const genAI = new GoogleGenerativeAI(apiKey)
    this.model  = genAI.getGenerativeModel({ model: modelId })
  }

  async analyze(imageBase64: string, mimeType: string): Promise<VisionAnalysisResult> {
    const safeMime = SUPPORTED_MIME_TYPES.has(mimeType) ? mimeType : 'image/jpeg'

    const response = await this.model.generateContent([
      { inlineData: { mimeType: safeMime, data: imageBase64 } },
      PROMPT,
    ])

    const raw = extractJson(response.response.text())

    return {
      name:       String(raw.name       ?? 'ไม่สามารถระบุอาหารได้'),
      calories:   Number(raw.calories   ?? 0),
      protein:    Number(raw.protein    ?? 0),
      carbs:      Number(raw.carbs      ?? 0),
      fat:        Number(raw.fat        ?? 0),
      serving:    String(raw.serving    ?? '1 หน่วยบริโภค'),
      confidence: Number(raw.confidence ?? 0),
    }
  }
}
