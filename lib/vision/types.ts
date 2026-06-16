export interface VisionAnalysisResult {
  name:       string
  calories:   number
  protein:    number
  carbs:      number
  fat:        number
  serving:    string
  confidence: number
}

export interface IVisionService {
  analyze(imageBase64: string, mimeType: string): Promise<VisionAnalysisResult>
}
