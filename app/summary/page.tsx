'use client'

import { useEffect, useState, useCallback } from 'react'
import BottomNav from '@/components/BottomNav'
import CalorieRing from '@/components/CalorieRing'
import { TEXT } from '@/constants/text.th'
import { api, type PeriodSummary } from '@/lib/api'

type Period = 'week' | 'month'

const MACRO_GOALS = { protein: 120, carbs: 250, fat: 65 }

const DAY_LABELS: Record<number, string> = { 0: 'อา', 1: 'จ', 2: 'อ', 3: 'พ', 4: 'พฤ', 5: 'ศ', 6: 'ส' }

function getMondayOfWeek(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}

function shortDay(dateStr: string): string {
  return DAY_LABELS[new Date(dateStr).getDay()] ?? dateStr
}

export default function SummaryPage() {
  const [period,  setPeriod]  = useState<Period>('week')
  const [data,    setData]    = useState<PeriodSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const load = useCallback(async (p: Period) => {
    setLoading(true)
    setError(null)
    try {
      const now = new Date()
      const result = p === 'week'
        ? await api.summary.weekly(getMondayOfWeek())
        : await api.summary.monthly(now.getFullYear(), now.getMonth() + 1)
      setData(result)
    } catch {
      setError('โหลดข้อมูลไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load(period) }, [load, period])

  const goal         = data?.days[0]?.goal ?? 1800
  const avgCalories  = data?.averageCalories ?? 0
  const maxCalories  = data ? Math.max(...data.days.map((d) => d.calories), goal) : goal

  const MACRO_AVGS = [
    { label: TEXT.protein, avg: data?.averageProtein ?? 0, goal: MACRO_GOALS.protein, color: '#1D9E75' },
    { label: TEXT.carbs,   avg: data?.averageCarbs   ?? 0, goal: MACRO_GOALS.carbs,   color: '#EF9F27' },
    { label: TEXT.fat,     avg: data?.averageFat     ?? 0, goal: MACRO_GOALS.fat,     color: '#D85A30' },
  ]

  return (
    <main className="min-h-screen bg-[#F5F5F3] pb-[76px]">
      <header className="bg-white px-4 pt-12 pb-4 sticky top-0 z-10 shadow-sm">
        <h1 className="text-xl font-bold text-[#1a1a18]">{TEXT.summaryTitle}</h1>
      </header>

      <div className="px-4 py-4 space-y-4 max-w-lg mx-auto">

        {/* Period toggle */}
        <div className="flex bg-white rounded-[8px] p-1 shadow-sm">
          {(['week', 'month'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className="flex-1 h-[40px] rounded-[6px] text-sm font-medium transition-all"
              style={{
                backgroundColor: period === p ? '#1D9E75' : 'transparent',
                color:           period === p ? '#fff'    : '#5F5E5A',
              }}
            >
              {p === 'week' ? TEXT.weekly : TEXT.monthly}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-[#FFF0ED] border border-[#D85A30] rounded-[8px] px-3 py-2 text-sm text-[#D85A30] text-center">
            {error}
          </div>
        )}

        {/* Average summary */}
        <section className="bg-white rounded-[12px] p-4 shadow-sm flex items-center gap-4">
          {loading ? (
            <div className="flex-1 flex justify-center py-4">
              <div className="w-8 h-8 border-4 border-[#E8E6E0] border-t-[#1D9E75] rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <CalorieRing calories={avgCalories} goal={goal} size={100} />
              <div>
                <p className="text-xs text-[#B4B2A9]">{TEXT.averageCalories}</p>
                <p className="text-3xl font-bold text-[#1a1a18]">{avgCalories.toLocaleString('th-TH')}</p>
                <p className="text-xs text-[#5F5E5A]">kcal / {TEXT.day}</p>
                <span className="mt-2 inline-block text-xs px-2 py-0.5 rounded-full font-medium"
                  style={{
                    backgroundColor: avgCalories <= goal ? '#E8F8F2' : '#FFF0ED',
                    color:           avgCalories <= goal ? '#1D9E75' : '#D85A30',
                  }}
                >
                  {avgCalories <= goal ? TEXT.onTrack : TEXT.overGoal}
                </span>
              </div>
            </>
          )}
        </section>

        {/* Bar chart */}
        <section className="bg-white rounded-[12px] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a1a18] mb-4">{TEXT.caloriesPerDay}</h2>

          {loading ? (
            <div className="flex justify-center py-6">
              <div className="w-6 h-6 border-4 border-[#E8E6E0] border-t-[#1D9E75] rounded-full animate-spin" />
            </div>
          ) : data?.days.length === 0 ? (
            <p className="text-center text-sm text-[#B4B2A9] py-4">ยังไม่มีข้อมูล</p>
          ) : (
            <>
              <div className="flex items-end gap-1.5" style={{ height: 120 }}>
                {(data?.days ?? []).map(({ date, calories: cal }) => {
                  const isOver   = cal > goal
                  const heightPx = maxCalories > 0 ? Math.round((cal / maxCalories) * 100) : 0
                  return (
                    <div key={date} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                      <div
                        className="w-full rounded-t-[4px] transition-all duration-500"
                        style={{ height: `${heightPx}%`, backgroundColor: isOver ? '#D85A30' : '#1D9E75', opacity: 0.85 }}
                      />
                      <span className="text-[9px] text-[#B4B2A9] leading-none">{shortDay(date)}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-3 pt-2 border-t border-[#E8E6E0] flex gap-4 text-[10px] text-[#B4B2A9]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#1D9E75] inline-block" />{TEXT.withinGoal}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#D85A30] inline-block" />{TEXT.overGoal}</span>
              </div>
            </>
          )}
        </section>

        {/* Macro breakdown */}
        <section className="bg-white rounded-[12px] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a1a18] mb-3">{TEXT.macroBreakdown}</h2>
          <div className="space-y-3">
            {MACRO_AVGS.map(({ label, avg, goal: macroGoal, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#5F5E5A]">{label}</span>
                  <span className="font-medium text-[#1a1a18]">{avg}g / {macroGoal}g</span>
                </div>
                <div className="h-2 bg-[#E8E6E0] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((avg / macroGoal) * 100, 100)}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      <BottomNav />
    </main>
  )
}
