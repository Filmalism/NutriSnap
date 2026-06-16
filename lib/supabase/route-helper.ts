import { NextResponse } from 'next/server'
import { createClient } from './server'
import type { SupabaseClient } from '@supabase/supabase-js'

interface AuthResult {
  supabase: SupabaseClient
  userId:   string
}

/**
 * Resolves the authenticated user from the request cookies.
 * Throws a 401 NextResponse if the session is missing or invalid.
 */
export async function requireAuth(): Promise<AuthResult | NextResponse> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return { supabase, userId: user.id }
}

export function isNextResponse(value: unknown): value is NextResponse {
  return value instanceof NextResponse
}
