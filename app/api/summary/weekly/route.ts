import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'

// GET /api/summary/weekly?start=YYYY-MM-DD
// Returns per-day totals + averages for 7 days starting from `start`.
export async function GET(request: Request) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { searchParams } = new URL(request.url)
  const start = searchParams.get('start')

  if (!start) {
    return NextResponse.json({ error: 'Missing ?start=YYYY-MM-DD' }, { status: 400 })
  }

  // Calculate end date (exclusive): start + 7 days
  const startDate = new Date(start)
  const endDate   = new Date(startDate)
  endDate.setDate(endDate.getDate() + 7)
  const end = endDate.toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('meals')
    .select('date, calories, protein, carbs, fat')
    .eq('user_id', userId)
    .gte('date', start)
    .lt('date', end)
    .order('date', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Aggregate per day
  const byDate = new Map<string, { calories: number; protein: number; carbs: number; fat: number }>()
  for (const row of data) {
    const existing = byDate.get(row.date) ?? { calories: 0, protein: 0, carbs: 0, fat: 0 }
    byDate.set(row.date, {
      calories: existing.calories + row.calories,
      protein:  existing.protein  + Number(row.protein),
      carbs:    existing.carbs    + Number(row.carbs),
      fat:      existing.fat      + Number(row.fat),
    })
  }

  // Get the user's goal for the ring display
  const { data: goals } = await supabase
    .from('user_goals')
    .select('calorie_goal')
    .eq('user_id', userId)
    .maybeSingle()

  const goal = goals?.calorie_goal ?? 1800

  const days = Array.from(byDate.entries()).map(([date, totals]) => ({
    date,
    calories: totals.calories,
    goal,
  }))

  const count           = days.length || 1
  const averageCalories = Math.round(days.reduce((s, d) => s + d.calories, 0) / count)
  const averageProtein  = Math.round(
    Array.from(byDate.values()).reduce((s, d) => s + d.protein, 0) / count
  )
  const averageCarbs    = Math.round(
    Array.from(byDate.values()).reduce((s, d) => s + d.carbs, 0) / count
  )
  const averageFat      = Math.round(
    Array.from(byDate.values()).reduce((s, d) => s + d.fat, 0) / count
  )

  return NextResponse.json({ days, averageCalories, averageProtein, averageCarbs, averageFat })
}
