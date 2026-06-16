import type { IVisionService, VisionAnalysisResult } from './types'

// Stub — implement when switching VISION_PROVIDER=claude
// Install: npm install @anthropic-ai/sdk
// Model:   claude-opus-4-8  or  claude-sonnet-4-6
export class ClaudeVisionService implements IVisionService {
  async analyze(_imageBase64: string, _mimeType: string): Promise<VisionAnalysisResult> {
    throw new Error(
      'Claude vision not yet implemented. ' +
      'Add Anthropic SDK and implement analyze() in lib/vision/claude.ts'
    )
  }
}
