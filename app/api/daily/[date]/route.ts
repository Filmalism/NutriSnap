import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'

// GET /api/daily/:date
// Returns calorie + macro totals for the given date, plus the user's calorie goal.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { date } = await params

  // Try the daily_summary view first (only returns a row if meals exist)
  const { data: summary } = await supabase
    .from('daily_summary')
    .select('calories, protein, carbs, fat, goal')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle()

  if (summary) {
    return NextResponse.json({ date, ...summary })
  }

  // No meals logged yet — return zeros with the user's stored goal
  const { data: goals } = await supabase
    .from('user_goals')
    .select('calorie_goal')
    .eq('user_id', userId)
    .maybeSingle()

  return NextResponse.json({
    date,
    calories: 0,
    protein:  0,
    carbs:    0,
    fat:      0,
    goal:     goals?.calorie_goal ?? 1800,
  })
}
