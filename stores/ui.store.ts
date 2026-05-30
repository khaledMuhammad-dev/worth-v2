'use client'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export interface ModalState {
  isOpen:  boolean
  data?:   unknown
}

interface UIState {
  sidebarCollapsed:   boolean
  sidebarMobileOpen:  boolean
  theme:              'light' | 'dark' | 'system'
  language:           'en' | 'ar'
  modals:             Record<string, ModalState>
  isPageLoading:      boolean
  unsavedChanges:     Record<string, boolean>
}

interface UIActions {
  setSidebarCollapsed:  (v: boolean) => void
  setSidebarMobileOpen: (v: boolean) => void
  setTheme:             (t: 'light' | 'dark' | 'system') => void
  setLanguage:          (l: 'en' | 'ar') => void
  openModal:            (key: string, data?: unknown) => void
  closeModal:           (key: string) => void
  setPageLoading:       (v: boolean) => void
  setUnsavedChanges:    (key: string, v: boolean) => void
  clearUnsavedChanges:  (key: string) => void
}

export const useUIStore = create<UIState & UIActions>()(
  persist(
    immer((set) => ({
      sidebarCollapsed:  false,
      sidebarMobileOpen: false,
      theme:             'system',
      language:          'en',
      modals:            {},
      isPageLoading:     false,
      unsavedChanges:    {},

      setSidebarCollapsed:  (v) => set((s) => { s.sidebarCollapsed = v }),
      setSidebarMobileOpen: (v) => set((s) => { s.sidebarMobileOpen = v }),
      setTheme:             (t) => set((s) => { s.theme = t }),
      setLanguage:          (l) => set((s) => { s.language = l }),

      openModal:  (key, data) => set((s) => { s.modals[key] = { isOpen: true, data } }),
      closeModal: (key) => set((s) => { s.modals[key] = { isOpen: false } }),

      setPageLoading: (v) => set((s) => { s.isPageLoading = v }),

      setUnsavedChanges:   (key, v) => set((s) => { s.unsavedChanges[key] = v }),
      clearUnsavedChanges: (key) => set((s) => { delete s.unsavedChanges[key] }),
    })),
    {
      name: 'worth-admin-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        theme:            s.theme,
        language:         s.language,
      }),
    }
  )
)

export const useSidebarCollapsed  = () => useUIStore((s) => s.sidebarCollapsed)
export const useMobileDrawerOpen  = () => useUIStore((s) => s.sidebarMobileOpen)
export const useTheme             = () => useUIStore((s) => s.theme)
export const useAdminLanguage     = () => useUIStore((s) => s.language)
export const useModal             = (key: string) => useUIStore((s) => s.modals[key] ?? { isOpen: false })
export const useUnsavedChanges    = (key: string) => useUIStore((s) => s.unsavedChanges[key] ?? false)
