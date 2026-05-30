'use client'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { AdminUser } from '@/lib/rbac/types'

interface AuthState {
  user: AdminUser | null
  isLoading: boolean
  isAuthenticated: boolean
}

interface AuthActions {
  setUser: (user: AdminUser | null) => void
  setLoading: (v: boolean) => void
  logout: () => void
  updateUser: (updates: Partial<AdminUser>) => void
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    immer((set) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,

      setUser: (user) => set((s) => {
        s.user = user
        s.isAuthenticated = !!user
        s.isLoading = false
      }),

      setLoading: (v) => set((s) => { s.isLoading = v }),

      logout: () => set((s) => {
        s.user = null
        s.isAuthenticated = false
        s.isLoading = false
      }),

      updateUser: (updates) => set((s) => {
        if (s.user) Object.assign(s.user, updates)
      }),
    })),
    {
      name: 'worth-admin-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({
        user: s.user
          ? {
              uid:         s.user.uid,
              email:       s.user.email,
              displayName: s.user.displayName,
              role:        s.user.role,
              photoURL:    s.user.photoURL,
              isActive:    s.user.isActive,
              createdAt:   s.user.createdAt,
              updatedAt:   s.user.updatedAt,
            }
          : null,
        isAuthenticated: s.isAuthenticated,
        isLoading: false,
      }),
    }
  )
)

export const useCurrentUser     = () => useAuthStore((s) => s.user)
export const useIsAuthenticated = () => useAuthStore((s) => s.isAuthenticated)
export const useAuthLoading     = () => useAuthStore((s) => s.isLoading)
