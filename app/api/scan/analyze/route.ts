import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'
import { getVisionService } from '@/lib/vision'

// POST /api/scan/analyze
// Body: multipart/form-data with field "image" (File)
export async function POST(request: Request) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth

  const formData = await request.formData()
  const image    = formData.get('image') as File | null

  if (!image) {
    return NextResponse.json({ error: 'No image provided' }, { status: 400 })
  }

  const bytes    = await image.arrayBuffer()
  const base64   = Buffer.from(bytes).toString('base64')

  try {
    const service = getVisionService()
    const result  = await service.analyze(base64, image.type || 'image/jpeg')
    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Vision service error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
