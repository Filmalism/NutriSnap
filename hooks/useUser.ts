'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export interface UserProfile {
  name:      string
  email:     string
  avatarUrl: string | null
}

function toProfile(user: User): UserProfile {
  const meta = user.user_metadata as Record<string, string>
  return {
    name:      meta.full_name ?? meta.name ?? user.email?.split('@')[0] ?? 'ผู้ใช้',
    email:     user.email ?? '',
    avatarUrl: meta.avatar_url ?? null,
  }
}

export function useUser() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getSession().then(({ data: { session } }) => {
      setProfile(session?.user ? toProfile(session.user) : null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setProfile(session?.user ? toProfile(session.user) : null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { profile, loading }
}
