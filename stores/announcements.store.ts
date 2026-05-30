'use client'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

interface AnnouncementsState {
  dismissedIds: string[]
}

interface AnnouncementsActions {
  dismiss: (id: string) => void
  reset:   () => void
}

export const useAnnouncementsStore = create<AnnouncementsState & AnnouncementsActions>()(
  persist(
    immer((set) => ({
      dismissedIds: [],

      dismiss: (id) => set((s) => {
        if (!s.dismissedIds.includes(id)) s.dismissedIds.push(id)
      }),

      reset: () => set((s) => { s.dismissedIds = [] }),
    })),
    {
      name: 'worth-announcements',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
