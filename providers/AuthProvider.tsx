'use client'
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/auth.store'
import type { AdminUser } from '@/lib/rbac/types'

export function AuthProvider({
  children,
  user,
}: {
  children: React.ReactNode
  user: AdminUser | null
}) {
  const setUser = useAuthStore((s) => s.setUser)

  useEffect(() => {
    setUser(user)
  }, [user, setUser])

  return <>{children}</>
}
