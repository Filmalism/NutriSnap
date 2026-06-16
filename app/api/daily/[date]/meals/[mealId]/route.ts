import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'

// DELETE /api/daily/:date/meals/:mealId
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ date: string; mealId: string }> }
) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { mealId } = await params

  const { error } = await supabase
    .from('meals')
    .delete()
    .eq('id', mealId)
    .eq('user_id', userId) // RLS + extra safety: only delete own meals

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
