import { NextResponse } from 'next/server'
import { requireAuth, isNextResponse } from '@/lib/supabase/route-helper'

type GoalsRow = {
  calorie_goal:   number
  protein_goal:   number
  carbs_goal:     number
  fat_goal:       number
  weight:         number | null
  height:         number | null
  age:            number | null
  gender:         string | null
  activity_level: string | null
}

function toApi(row: GoalsRow) {
  return {
    calorieGoal:   row.calorie_goal,
    proteinGoal:   row.protein_goal,
    carbsGoal:     row.carbs_goal,
    fatGoal:       row.fat_goal,
    weight:        row.weight,
    height:        row.height,
    age:           row.age,
    gender:        row.gender,
    activityLevel: row.activity_level,
  }
}

const DEFAULTS: GoalsRow = {
  calorie_goal:   1800,
  protein_goal:   120,
  carbs_goal:     250,
  fat_goal:       65,
  weight:         null,
  height:         null,
  age:            null,
  gender:         null,
  activity_level: null,
}

// GET /api/goals
export async function GET() {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const { data, error } = await supabase
    .from('user_goals')
    .select('calorie_goal, protein_goal, carbs_goal, fat_goal, weight, height, age, gender, activity_level')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(toApi(data ?? DEFAULTS))
}

// PUT /api/goals
export async function PUT(request: Request) {
  const auth = await requireAuth()
  if (isNextResponse(auth)) return auth
  const { supabase, userId } = auth

  const body = await request.json() as {
    calorieGoal?:   number
    proteinGoal?:   number
    carbsGoal?:     number
    fatGoal?:       number
    weight?:        number
    height?:        number
    age?:           number
    gender?:        string
    activityLevel?: string
  }

  const patch: Record<string, unknown> = { user_id: userId }
  if (body.calorieGoal   !== undefined) patch.calorie_goal   = body.calorieGoal
  if (body.proteinGoal   !== undefined) patch.protein_goal   = body.proteinGoal
  if (body.carbsGoal     !== undefined) patch.carbs_goal     = body.carbsGoal
  if (body.fatGoal       !== undefined) patch.fat_goal       = body.fatGoal
  if (body.weight        !== undefined) patch.weight         = body.weight
  if (body.height        !== undefined) patch.height         = body.height
  if (body.age           !== undefined) patch.age            = body.age
  if (body.gender        !== undefined) patch.gender         = body.gender
  if (body.activityLevel !== undefined) patch.activity_level = body.activityLevel

  const { data, error } = await supabase
    .from('user_goals')
    .upsert(patch, { onConflict: 'user_id' })
    .select('calorie_goal, protein_goal, carbs_goal, fat_goal, weight, height, age, gender, activity_level')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(toApi(data as GoalsRow))
}
