'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Suspense } from 'react'

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

function AuthPageInner() {
  const searchParams = useSearchParams()
  const [loading, setLoading]   = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const err = searchParams.get('error')
    if (err) setErrorMsg('เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง')
  }, [searchParams])

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setErrorMsg(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt:      'consent',
        },
      },
    })

    if (error) {
      setErrorMsg('เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง')
      setLoading(false)
    }
    // On success the browser redirects — no need to setLoading(false)
  }

  return (
    <main className="min-h-screen bg-[#F5F5F3] flex flex-col items-center justify-center px-4">

      {/* Logo / brand */}
      <div className="mb-10 flex flex-col items-center gap-3">
        <div className="w-[72px] h-[72px] rounded-[20px] bg-[#1D9E75] flex items-center justify-center shadow-lg">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden>
            <circle cx="20" cy="20" r="14" stroke="white" strokeWidth="3" strokeDasharray="22 66" strokeLinecap="round" transform="rotate(-90 20 20)" />
            <circle cx="20" cy="20" r="7"  stroke="white" strokeWidth="3" />
            <circle cx="20" cy="20" r="2"  fill="white" />
          </svg>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1a1a18]">NutriSnap</h1>
          <p className="text-sm text-[#5F5E5A] mt-1">ติดตามโภชนาการด้วยการสแกน AI</p>
        </div>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-[12px] shadow-sm p-6 space-y-5">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-[#1a1a18]">เข้าสู่ระบบ</h2>
          <p className="text-sm text-[#B4B2A9] mt-1">เพื่อเริ่มติดตามโภชนาการของคุณ</p>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="bg-[#FFF0ED] border border-[#D85A30] rounded-[8px] px-3 py-2 text-sm text-[#D85A30] text-center">
            {errorMsg}
          </div>
        )}

        {/* Google sign-in button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-[52px] flex items-center justify-center gap-3 border border-[#E8E6E0] rounded-[12px] bg-white text-sm font-medium text-[#1a1a18] shadow-sm active:bg-[#F5F5F3] transition-colors disabled:opacity-60"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-[#E8E6E0] border-t-[#1D9E75] rounded-full animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          <span>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google'}</span>
        </button>

        <p className="text-[11px] text-[#B4B2A9] text-center leading-relaxed">
          การเข้าสู่ระบบแสดงว่าคุณยอมรับ{' '}
          <span className="text-[#1D9E75]">นโยบายความเป็นส่วนตัว</span>{' '}
          ของเรา
        </p>
      </div>

      {/* Feature highlights */}
      <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-sm">
        {[
          { emoji: '📸', text: 'สแกนอาหาร\nด้วย AI' },
          { emoji: '📊', text: 'ติดตาม\nโภชนาการ' },
          { emoji: '🎯', text: 'ตั้งเป้าหมาย\nสุขภาพ' },
        ].map(({ emoji, text }) => (
          <div key={text} className="flex flex-col items-center gap-1 text-center">
            <span className="text-2xl">{emoji}</span>
            <p className="text-[11px] text-[#5F5E5A] leading-tight whitespace-pre-line">{text}</p>
          </div>
        ))}
      </div>

    </main>
  )
}

// useSearchParams requires Suspense boundary in Next.js 15
export default function AuthPage() {
  return (
    <Suspense>
      <AuthPageInner />
    </Suspense>
  )
}
