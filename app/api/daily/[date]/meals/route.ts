import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'

type MealRow = {
  id:        string
  name:      string
  calories:  number
  protein:   number
  carbs:     number
  fat:       number
  serving:   string | null
  logged_at: string
}

function toApi(row: MealRow) {
  return {
    id:       row.id,
    name:     row.name,
    calories: row.calories,
    protein:  Number(row.protein),
    carbs:    Number(row.carbs),
    fat:      Number(row.fat),
    serving:  row.serving ?? '',
    loggedAt: row.logged_at,
  }
}

// GET /api/daily/:date/meals
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { date } = await params

  const { data, error } = await supabase
    .from('meals')
    .select('id, name, calories, protein, carbs, fat, serving, logged_at')
    .eq('user_id', userId)
    .eq('date', date)
    .order('logged_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json((data as MealRow[]).map(toApi))
}

// POST /api/daily/:date/meals
export async function POST(
  request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { date } = await params

  const body = await request.json() as {
    name:     string
    calories: number
    protein:  number
    carbs:    number
    fat:      number
    serving:  string
  }

  const { data, error } = await supabase
    .from('meals')
    .insert({
      user_id:  userId,
      date,
      name:     body.name,
      calories: body.calories,
      protein:  body.protein,
      carbs:    body.carbs,
      fat:      body.fat,
      serving:  body.serving ?? null,
    })
    .select('id, name, calories, protein, carbs, fat, serving, logged_at')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(toApi(data as MealRow), { status: 201 })
}
