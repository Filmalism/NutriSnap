'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { registerTokenGetter } from '@/lib/api'

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const supabase = createClient()

    // Register a live token getter — every API call fetches a fresh token from
    // the active session, so there's no race between session hydration and data load.
    registerTokenGetter(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      return session?.access_token ?? null
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      // Re-registration not needed; getter already reads live session.
    })

    return () => subscription.unsubscribe()
  }, [])

  return <>{children}</>
}
