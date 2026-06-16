'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import { TEXT } from '@/constants/text.th'
import { api } from '@/lib/api'

type ScanState = 'idle' | 'scanning' | 'result' | 'saving'

interface ScanResult {
  name:     string
  calories: number
  protein:  number
  carbs:    number
  fat:      number
  serving:  string
}

function today() {
  return new Date().toISOString().split('T')[0]
}

export default function ScanPage() {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [state,   setState]  = useState<ScanState>('idle')
  const [result,  setResult] = useState<ScanResult | null>(null)
  const [error,   setError]  = useState<string | null>(null)

  const handleCapture = () => fileRef.current?.click()

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setState('scanning')
    setError(null)

    try {
      const data = await api.scan.analyze(file)
      setResult(data)
      setState('result')
    } catch {
      setError('วิเคราะห์ภาพไม่สำเร็จ กรุณาลองใหม่')
      setState('idle')
    }
    e.target.value = ''
  }

  const handleAdd = async () => {
    if (!result) return
    setState('saving')
    setError(null)
    try {
      await api.daily.addMeal(today(), {
        name:     result.name,
        calories: result.calories,
        protein:  result.protein,
        carbs:    result.carbs,
        fat:      result.fat,
        serving:  result.serving,
      })
      router.push('/dashboard')
    } catch {
      setError('บันทึกไม่สำเร็จ กรุณาลองใหม่')
      setState('result')
    }
  }

  const handleReset = () => { setState('idle'); setResult(null); setError(null) }

  const MACRO_CHIPS = result
    ? [
        { label: TEXT.protein, value: result.protein, color: '#1D9E75' },
        { label: TEXT.carbs,   value: result.carbs,   color: '#EF9F27' },
        { label: TEXT.fat,     value: result.fat,     color: '#D85A30' },
      ]
    : []

  return (
    <main className="min-h-screen bg-[#1a1a18] pb-[76px] flex flex-col">

      <header className="px-4 pt-12 pb-3">
        <h1 className="text-lg font-bold text-white">{TEXT.scanTitle}</h1>
        <p className="text-sm text-[#B4B2A9]">{TEXT.scanSubtitle}</p>
      </header>

      <div className="flex-1 mx-4 space-y-3">

        {/* Viewfinder — whole area is tappable when idle */}
        <div
          className="relative w-full aspect-square rounded-[12px] overflow-hidden bg-[#2a2a28]"
          onClick={state === 'idle' ? handleCapture : undefined}
          style={{ cursor: state === 'idle' ? 'pointer' : 'default' }}
        >

          {state === 'idle' && (
            <>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <path d="M23 19C23 20.1046 22.1046 21 21 21H3C1.89543 21 1 20.1046 1 19V8C1 6.89543 1.89543 6 3 6H7L9 3H15L17 6H21C22.1046 6 23 6.89543 23 8V19Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="13" r="4" stroke="white" strokeWidth="2" />
                  </svg>
                </div>
                <p className="text-sm text-white/60">{TEXT.tapToCapture}</p>
              </div>
              {(['tl','tr','bl','br'] as const).map((pos) => (
                <div key={pos} className="absolute w-8 h-8" style={{
                  top:    pos.startsWith('t') ? 16 : undefined, bottom: pos.startsWith('b') ? 16 : undefined,
                  left:   pos.endsWith('l')   ? 16 : undefined, right:  pos.endsWith('r')   ? 16 : undefined,
                  borderTop:    pos.startsWith('t') ? '2px solid rgba(255,255,255,0.6)' : undefined,
                  borderBottom: pos.startsWith('b') ? '2px solid rgba(255,255,255,0.6)' : undefined,
                  borderLeft:   pos.endsWith('l')   ? '2px solid rgba(255,255,255,0.6)' : undefined,
                  borderRight:  pos.endsWith('r')   ? '2px solid rgba(255,255,255,0.6)' : undefined,
                }} />
              ))}
            </>
          )}

          {state === 'scanning' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 border-4 border-[#1D9E75] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-white">{TEXT.analyzing}</p>
            </div>
          )}

          {(state === 'result' || state === 'saving') && result && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
              <p className="text-5xl">🍽️</p>
              <p className="text-white font-bold text-lg">{result.name}</p>
              <p className="font-bold text-2xl" style={{ color: '#1D9E75' }}>{result.calories} kcal</p>
              <p className="text-[#B4B2A9] text-xs">{result.serving}</p>
            </div>
          )}
        </div>

        {/* Result card */}
        {(state === 'result' || state === 'saving') && result && (
          <div className="bg-white rounded-[12px] p-4 space-y-3">
            <h3 className="font-semibold text-[#1a1a18]">{result.name}</h3>

            <div className="grid grid-cols-3 gap-2 text-center">
              {MACRO_CHIPS.map(({ label, value, color }) => (
                <div key={label} className="bg-[#F5F5F3] rounded-[8px] py-2">
                  <p className="font-bold text-sm" style={{ color }}>{value}g</p>
                  <p className="text-[10px] text-[#B4B2A9]">{label}</p>
                </div>
              ))}
            </div>

            {error && (
              <p className="text-xs text-[#D85A30] text-center">{error}</p>
            )}

            <button
              onClick={handleAdd}
              disabled={state === 'saving'}
              className="w-full h-[48px] bg-[#1D9E75] text-white font-semibold rounded-[8px] text-sm active:opacity-90 disabled:opacity-60"
            >
              {state === 'saving' ? 'กำลังบันทึก...' : TEXT.addToLog}
            </button>
            <button onClick={handleReset} className="w-full h-[44px] text-[#5F5E5A] text-sm">
              {TEXT.scanAgain}
            </button>
          </div>
        )}
      </div>

      {/* Shutter */}
      {state === 'idle' && (
        <div className="flex justify-center py-6">
          <button onClick={handleCapture} aria-label="ถ่ายรูป"
            className="w-[72px] h-[72px] rounded-full bg-white flex items-center justify-center shadow-lg active:scale-95 transition-transform">
            <div className="w-[58px] h-[58px] rounded-full bg-[#1D9E75]" />
          </button>
        </div>
      )}

      {/* No capture="environment" — that attribute blocks desktop file picker when no camera is found */}
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={handleFile} />

      <BottomNav />
    </main>
  )
}
