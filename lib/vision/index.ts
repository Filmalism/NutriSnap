import type { IVisionService } from './types'

export type { IVisionService, VisionAnalysisResult } from './types'

/**
 * Returns the configured vision service.
 * Switch providers by setting VISION_PROVIDER in .env.local:
 *   VISION_PROVIDER=gemini   → Gemini 2.5 Flash (default, free tier)
 *   VISION_PROVIDER=claude   → Claude with vision (requires @anthropic-ai/sdk)
 */
export function getVisionService(): IVisionService {
  const provider = process.env.VISION_PROVIDER ?? 'gemini'

  if (provider === 'gemini') {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set in .env.local')
    const { GeminiVisionService } = require('./gemini') as typeof import('./gemini')
    return new GeminiVisionService(apiKey)
  }

  if (provider === 'claude') {
    const { ClaudeVisionService } = require('./claude') as typeof import('./claude')
    return new ClaudeVisionService()
  }

  throw new Error(`Unknown VISION_PROVIDER="${provider}". Use "gemini" or "claude".`)
}
