'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import BottomNav from '@/components/BottomNav'
import { TEXT } from '@/constants/text.th'
import { api, type UserGoals } from '@/lib/api'

type Gender        = 'male' | 'female'
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary:   1.2,
  light:       1.375,
  moderate:    1.55,
  active:      1.725,
  very_active: 1.9,
}

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary:   TEXT.activitySedentary,
  light:       TEXT.activityLight,
  moderate:    TEXT.activityModerate,
  active:      TEXT.activityActive,
  very_active: TEXT.activityVeryActive,
}

interface GoalForm {
  gender:         Gender
  age:            number
  weight:         number
  height:         number
  activity:       ActivityLevel
  targetCalories: number | null
}

const DEFAULTS: GoalForm = {
  gender: 'male', age: 30, weight: 65, height: 170,
  activity: 'moderate', targetCalories: null,
}

const NUMERIC_FIELDS: Array<{
  key: keyof Pick<GoalForm, 'age' | 'weight' | 'height'>
  label: string; unit: string; min: number; max: number
}> = [
  { key: 'age',    label: TEXT.age,    unit: TEXT.years, min: 15,  max: 100 },
  { key: 'weight', label: TEXT.weight, unit: 'kg',       min: 30,  max: 250 },
  { key: 'height', label: TEXT.height, unit: 'cm',       min: 100, max: 250 },
]

export default function GoalsPage() {
  const [form,    setForm]    = useState<GoalForm>(DEFAULTS)
  const [saving,  setSaving]  = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const bmr  = useMemo(() => 10 * form.weight + 6.25 * form.height - 5 * form.age + (form.gender === 'male' ? 5 : -161), [form])
  const tdee = useMemo(() => Math.round(bmr * ACTIVITY_FACTORS[form.activity]), [bmr, form.activity])

  const loadGoals = useCallback(async () => {
    setLoading(true)
    try {
      const g: UserGoals = await api.goals.get()
      setForm({
        gender:         (g.gender as Gender)               ?? 'male',
        age:            g.age                              ?? 30,
        weight:         g.weight                           ?? 65,
        height:         g.height                           ?? 170,
        activity:       (g.activityLevel as ActivityLevel) ?? 'moderate',
        targetCalories: g.calorieGoal !== tdee ? g.calorieGoal : null,
      })
    } catch {
      // Non-fatal: user may not have saved goals yet, keep defaults
    } finally {
      setLoading(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { loadGoals() }, [loadGoals])

  function update<K extends keyof GoalForm>(key: K, value: GoalForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      await api.goals.update({
        calorieGoal:   form.targetCalories ?? tdee,
        proteinGoal:   120,
        carbsGoal:     250,
        fatGoal:       65,
        weight:        form.weight,
        height:        form.height,
        age:           form.age,
        gender:        form.gender,
        activityLevel: form.activity,
      })
      setSaved(true)
    } catch {
      setError('บันทึกไม่สำเร็จ กรุณาลองใหม่')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F5F3] pb-[76px]">
      <header className="bg-white px-4 pt-12 pb-4 sticky top-0 z-10 shadow-sm">
        <h1 className="text-xl font-bold text-[#1a1a18]">{TEXT.goalsTitle}</h1>
        <p className="text-sm text-[#B4B2A9]">{TEXT.goalsSubtitle}</p>
      </header>

      <div className="px-4 py-4 space-y-4 max-w-lg mx-auto">

        {/* TDEE result */}
        <section className="bg-[#1D9E75] rounded-[12px] p-5 text-white">
          <p className="text-sm opacity-80">{TEXT.yourTDEE}</p>
          {loading ? (
            <div className="h-10 flex items-center"><div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" /></div>
          ) : (
            <>
              <p className="text-4xl font-bold mt-0.5">{tdee}</p>
              <p className="text-sm opacity-80">kcal / {TEXT.day}</p>
              <p className="text-xs opacity-60 mt-1">BMR: {Math.round(bmr)} kcal</p>
            </>
          )}
        </section>

        {error && (
          <div className="bg-[#FFF0ED] border border-[#D85A30] rounded-[8px] px-3 py-2 text-sm text-[#D85A30] text-center">{error}</div>
        )}

        {/* Personal info */}
        <section className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E8E6E0]">
            <h2 className="text-sm font-semibold text-[#1a1a18]">{TEXT.personalInfo}</h2>
          </div>

          {/* Gender */}
          <div className="px-4 py-3 border-b border-[#E8E6E0]">
            <p className="text-xs text-[#B4B2A9] mb-2">{TEXT.gender}</p>
            <div className="flex gap-2">
              {(['male', 'female'] as Gender[]).map((g) => (
                <button key={g} onClick={() => update('gender', g)}
                  className="flex-1 h-[44px] rounded-[8px] text-sm font-medium transition-all"
                  style={{ backgroundColor: form.gender === g ? '#1D9E75' : '#F5F5F3', color: form.gender === g ? '#fff' : '#5F5E5A' }}
                >
                  {g === 'male' ? TEXT.male : TEXT.female}
                </button>
              ))}
            </div>
          </div>

          {/* Numeric steppers */}
          {NUMERIC_FIELDS.map(({ key, label, unit, min, max }) => (
            <div key={key} className="flex items-center justify-between px-4 border-b border-[#E8E6E0] last:border-0" style={{ minHeight: 56 }}>
              <span className="text-sm text-[#1a1a18]">{label}</span>
              <div className="flex items-center gap-2">
                <button onClick={() => update(key, Math.max(min, (form[key] as number) - 1))}
                  className="w-8 h-8 rounded-full bg-[#F5F5F3] text-[#1D9E75] font-bold text-lg flex items-center justify-center">−</button>
                <span className="w-[72px] text-center text-sm font-semibold text-[#1a1a18]">{form[key] as number} {unit}</span>
                <button onClick={() => update(key, Math.min(max, (form[key] as number) + 1))}
                  className="w-8 h-8 rounded-full bg-[#F5F5F3] text-[#1D9E75] font-bold text-lg flex items-center justify-center">+</button>
              </div>
            </div>
          ))}
        </section>

        {/* Activity level */}
        <section className="bg-white rounded-[12px] shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E8E6E0]">
            <h2 className="text-sm font-semibold text-[#1a1a18]">{TEXT.activityLevel}</h2>
          </div>
          <div className="divide-y divide-[#E8E6E0]">
            {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((level) => (
              <button key={level} onClick={() => update('activity', level)}
                className="w-full flex items-center justify-between px-4 text-left active:bg-[#F5F5F3]" style={{ minHeight: 52 }}>
                <span className="text-sm text-[#1a1a18] pr-4">{ACTIVITY_LABELS[level]}</span>
                {form.activity === level && (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
                    <path d="M4 10L8 14L16 6" stroke="#1D9E75" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Custom calorie goal */}
        <section className="bg-white rounded-[12px] p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-[#1a1a18] mb-1">{TEXT.customCalorieGoal}</h2>
          <p className="text-xs text-[#B4B2A9] mb-3">{TEXT.customGoalHint}</p>
          <div className="flex items-center gap-2">
            <input type="number" inputMode="numeric"
              value={form.targetCalories ?? ''}
              placeholder={String(tdee)}
              onChange={(e) => update('targetCalories', e.target.value ? parseInt(e.target.value, 10) : null)}
              className="flex-1 h-[48px] border border-[#E8E6E0] rounded-[8px] px-3 text-sm text-[#1a1a18] focus:outline-none focus:border-[#1D9E75] transition-colors"
            />
            <span className="text-sm text-[#5F5E5A] flex-shrink-0">kcal</span>
          </div>
          {form.targetCalories !== null && (
            <button onClick={() => update('targetCalories', null)} className="mt-2 text-xs text-[#D85A30]">
              {TEXT.resetToTDEE}
            </button>
          )}
        </section>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-[52px] font-semibold rounded-[12px] text-sm transition-all disabled:opacity-60"
          style={{ backgroundColor: saved ? '#E8F8F2' : '#1D9E75', color: saved ? '#1D9E75' : '#fff' }}
        >
          {saving ? 'กำลังบันทึก...' : saved ? TEXT.saved : TEXT.saveGoals}
        </button>

      </div>

      <BottomNav />
    </main>
  )
}
