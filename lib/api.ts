const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''

// Token getter is registered by AuthProvider so every call gets a fresh token,
// avoiding race conditions between session hydration and first data fetch.
let _getToken: (() => Promise<string | null>) | null = null

export function registerTokenGetter(getter: () => Promise<string | null>): void {
  _getToken = getter
}

async function authHeader(): Promise<Record<string, string>> {
  const token = _getToken ? await _getToken() : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = await authHeader()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
      ...init?.headers,
    },
  })
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`)
  }
  return res.json() as Promise<T>
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DailyLog {
  date:     string
  calories: number
  protein:  number
  carbs:    number
  fat:      number
  goal:     number
}

export interface Meal {
  id:        string
  name:      string
  calories:  number
  protein:   number
  carbs:     number
  fat:       number
  serving:   string
  loggedAt:  string
}

export type MealInput = Omit<Meal, 'id' | 'loggedAt'>

export interface ScanResult {
  name:       string
  calories:   number
  protein:    number
  carbs:      number
  fat:        number
  serving:    string
  confidence: number
}

export interface DaySummary {
  date:     string
  calories: number
  goal:     number
}

export interface PeriodSummary {
  days:            DaySummary[]
  averageCalories: number
  averageProtein:  number
  averageCarbs:    number
  averageFat:      number
}

export type Gender        = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'

export interface UserGoals {
  calorieGoal:   number
  proteinGoal:   number
  carbsGoal:     number
  fatGoal:       number
  weight:        number
  height:        number
  age:           number
  gender:        Gender
  activityLevel: ActivityLevel
}

// ── API client ────────────────────────────────────────────────────────────────

export const api = {
  daily: {
    get: (date: string) =>
      request<DailyLog>(`/api/daily/${date}`),

    getMeals: (date: string) =>
      request<Meal[]>(`/api/daily/${date}/meals`),

    addMeal: (date: string, meal: MealInput) =>
      request<Meal>(`/api/daily/${date}/meals`, {
        method: 'POST',
        body:   JSON.stringify(meal),
      }),

    deleteMeal: (date: string, mealId: string) =>
      request<void>(`/api/daily/${date}/meals/${mealId}`, {
        method: 'DELETE',
      }),
  },

  scan: {
    analyze: async (image: File): Promise<ScanResult> => {
      const headers = await authHeader()
      const body    = new FormData()
      body.append('image', image)
      const res = await fetch(`${BASE_URL}/api/scan/analyze`, {
        method: 'POST',
        headers,
        body,
      })
      if (!res.ok) throw new Error(`Scan ${res.status}: ${await res.text()}`)
      return res.json() as Promise<ScanResult>
    },
  },

  summary: {
    weekly: (startDate: string) =>
      request<PeriodSummary>(`/api/summary/weekly?start=${startDate}`),

    monthly: (year: number, month: number) =>
      request<PeriodSummary>(`/api/summary/monthly?year=${year}&month=${month}`),
  },

  goals: {
    get: () =>
      request<UserGoals>('/api/goals'),

    update: (goals: Partial<UserGoals>) =>
      request<UserGoals>('/api/goals', {
        method: 'PUT',
        body:   JSON.stringify(goals),
      }),
  },
}
