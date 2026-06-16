'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import BottomNav from '@/components/BottomNav'
import CalorieRing from '@/components/CalorieRing'
import { TEXT } from '@/constants/text.th'
import { useUser } from '@/hooks/useUser'
import { api, type DailyLog, type Meal } from '@/lib/api'

const MACRO_CONFIG = [
  { key: 'protein' as const, label: TEXT.protein, color: '#1D9E75' },
  { key: 'carbs'   as const, label: TEXT.carbs,   color: '#EF9F27' },
  { key: 'fat'     as const, label: TEXT.fat,      color: '#D85A30' },
]

const MACRO_GOALS = { protein: 120, carbs: 250, fat: 65 }

function today() {
  return new Date().toISOString().split('T')[0]
}

export default function DashboardPage() {
  const { profile } = useUser()
  const [log,     setLog]     = useState<DailyLog | null>(null)
  const [meals,   setMeals]   = useState<Meal[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const date = today()

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [logData, mealsData] = await Promise.all([
        api.daily.get(date),
        api.daily.getMeals(date),
      ])
      setLog(logData)
      setMeals(mealsData)
    } catch {
      setError('โหลดข้อมูลไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { load() }, [load])

  const handleDeleteMeal = async (mealId: string) => {
    await api.daily.deleteMeal(date, mealId)
    setMeals((prev) => prev.filter((m) => m.id !== mealId))
    setLog((prev) => prev ? { ...prev, calories: prev.calories - (meals.find(m => m.id === mealId)?.calories ?? 0) } : prev)
  }

  const displayDate = new Date().toLocaleDateString('th-TH', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
  const firstName = profile?.name.split(' ')[0] ?? ''
  const calories  = log?.calories ?? 0
  const goal      = log?.goal ?? 1800

  return (
    <main className="min-h-screen bg-[#F5F5F3] pb-[76px]">

      {/* Header */}
      <header className="bg-white px-4 pt-12 pb-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#B4B2A9]">{displayDate}</p>
            <h1 className="text-xl font-bold text-[#1a1a18]">
              {TEXT.greeting}{firstName ? ` ${firstName}` : ''}
            </h1>
          </div>
          {profile && (
            <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-[#E8F8F2] flex items-center justify-center">
              {profile.avatarUrl ? (
                <Image src={profile.avatarUrl} alt={profile.name} width={40} height={40} className="object-cover w-full h-full" />
              ) : (
                <span className="text-[#1D9E75] font-bold text-sm">{profile.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="px-4 py-4 space-y-4 max-w-lg mx-auto">

        {/* Error */}
        {error && (
          <div className="bg-[#FFF0ED] border border-[#D85A30] rounded-[8px] px-3 py-2 text-sm text-[#D85A30] text-center">
            {error} — <button onClick={load} className="underline">ลองใหม่</button>
          </div>
        )}

        {/* Calorie summary card */}
        <section className="bg-white rounded-[12px] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#5F5E5A] mb-3">{TEXT.calorieToday}</h2>

          {loading ? (
            <div className="flex items-center justify-center h-[120px]">
              <div className="w-8 h-8 border-4 border-[#E8E6E0] border-t-[#1D9E75] rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-5">
                <CalorieRing calories={calories} goal={goal} size={120} />
                <div className="flex-1 min-w-0 space-y-3">
                  {MACRO_CONFIG.map(({ key, label, color }) => {
                    const current    = log ? Number(log[key]) : 0
                    const macroGoal  = MACRO_GOALS[key]
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-[#5F5E5A]">{label}</span>
                          <span className="font-medium text-[#1a1a18]">{current}g</span>
                        </div>
                        <div className="h-2 bg-[#E8E6E0] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width:           `${Math.min((current / macroGoal) * 100, 100)}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E8E6E0] flex justify-between items-center text-sm">
                <span className="text-[#5F5E5A]">{TEXT.remaining}</span>
                <span className="font-semibold" style={{ color: calories > goal ? '#D85A30' : '#1D9E75' }}>
                  {Math.max(goal - calories, 0).toLocaleString('th-TH')} kcal
                </span>
              </div>
            </>
          )}
        </section>

        {/* Recent meals */}
        <section className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8E6E0]">
            <h2 className="text-sm font-semibold text-[#1a1a18]">{TEXT.recentMeals}</h2>
            <span className="text-xs text-[#B4B2A9]">{meals.length} รายการ</span>
          </div>

          {loading ? (
            <div className="px-4 py-6 flex justify-center">
              <div className="w-6 h-6 border-4 border-[#E8E6E0] border-t-[#1D9E75] rounded-full animate-spin" />
            </div>
          ) : meals.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[#B4B2A9]">
              ยังไม่มีมื้ออาหารวันนี้
            </div>
          ) : (
            meals.map((meal, idx) => (
              <div
                key={meal.id}
                className={`flex items-center gap-3 px-4 py-3 ${idx < meals.length - 1 ? 'border-b border-[#E8E6E0]' : ''}`}
              >
                <div className="w-10 h-10 rounded-[8px] bg-[#E8F8F2] flex items-center justify-center flex-shrink-0 text-lg">
                  🍽️
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1a1a18] truncate">{meal.name}</p>
                  <p className="text-xs text-[#B4B2A9]">
                    {new Date(meal.loggedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#5F5E5A] flex-shrink-0">{meal.calories} kcal</span>
                <button
                  onClick={() => handleDeleteMeal(meal.id)}
                  aria-label="ลบมื้ออาหาร"
                  className="ml-1 w-7 h-7 flex items-center justify-center text-[#B4B2A9] hover:text-[#D85A30] transition-colors"
                >
                  ✕
                </button>
              </div>
            ))
          )}
        </section>

        {/* Quick scan CTA */}
        <button
          onClick={() => window.location.href = '/scan'}
          className="w-full h-[52px] bg-[#1D9E75] text-white font-semibold rounded-[12px] text-sm active:opacity-90 transition-opacity"
        >
          + {TEXT.addMeal}
        </button>

      </div>

      <BottomNav />
    </main>
  )
}
