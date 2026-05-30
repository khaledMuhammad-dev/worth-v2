'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export interface AdminNotification {
  id:         string
  type:       'contact' | 'booking' | 'blog' | 'system'
  title:      string
  body:       string
  resourceId: string | null
  data:       Record<string, string>
  read:       boolean
  createdAt:  string
}

/** @deprecated use AdminNotification */
export type Notification = AdminNotification

interface NotificationsState {
  notifications:    AdminNotification[]
  unreadCount:      number
  isOpen:           boolean
  isPushEnabled:    boolean
  pushToken:        string | null
  permissionStatus: 'unknown' | 'granted' | 'denied' | 'not_supported'
  isListening:      boolean
}

interface NotificationsActions {
  setNotifications:    (items: AdminNotification[]) => void
  addNotification:     (item: AdminNotification) => void
  markRead:            (id: string) => void
  markAllRead:         () => void
  removeNotification:  (id: string) => void
  setIsOpen:           (open: boolean) => void
  setPushEnabled:      (enabled: boolean, token?: string) => void
  setPermissionStatus: (status: NotificationsState['permissionStatus']) => void
  setIsListening:      (v: boolean) => void
  reset:               () => void
  /** @deprecated use markRead */
  markAsRead:          (id: string) => void
  /** @deprecated use markAllRead */
  markAllAsRead:       () => void
  /** @deprecated use setIsOpen */
  setOpen:             (v: boolean) => void
}

export const useNotificationsStore = create<NotificationsState & NotificationsActions>()(
  persist(
    immer((set) => ({
      notifications:    [],
      unreadCount:      0,
      isOpen:           false,
      isPushEnabled:    false,
      pushToken:        null,
      permissionStatus: 'unknown',
      isListening:      false,

      setNotifications: (items) =>
        set((s) => {
          s.notifications = items
          s.unreadCount = items.filter((n) => !n.read).length
        }),

      addNotification: (item) =>
        set((s) => {
          if (s.notifications.some((n) => n.id === item.id)) return
          s.notifications.unshift(item)
          if (!item.read) s.unreadCount += 1
        }),

      markRead: (id) =>
        set((s) => {
          const n = s.notifications.find((x) => x.id === id)
          if (n && !n.read) {
            n.read = true
            s.unreadCount = Math.max(0, s.unreadCount - 1)
          }
        }),

      markAllRead: () =>
        set((s) => {
          s.notifications.forEach((n) => { n.read = true })
          s.unreadCount = 0
        }),

      removeNotification: (id) =>
        set((s) => {
          const idx = s.notifications.findIndex((n) => n.id === id)
          if (idx !== -1) {
            if (!s.notifications[idx].read) s.unreadCount -= 1
            s.notifications.splice(idx, 1)
          }
        }),

      setIsOpen:           (open) => set((s) => { s.isOpen = open }),
      setPushEnabled:      (enabled, token) => set((s) => {
        s.isPushEnabled = enabled
        if (token) s.pushToken = token
        if (!enabled) s.pushToken = null
      }),
      setPermissionStatus: (status) => set((s) => { s.permissionStatus = status }),
      setIsListening:      (v) => set((s) => { s.isListening = v }),

      reset: () =>
        set((s) => {
          s.notifications = []
          s.unreadCount = 0
          s.isOpen = false
          s.isPushEnabled = false
          s.pushToken = null
          s.permissionStatus = 'unknown'
          s.isListening = false
        }),

      markAsRead:    (id) => set((s) => {
        const n = s.notifications.find((x) => x.id === id)
        if (n && !n.read) {
          n.read = true
          s.unreadCount = Math.max(0, s.unreadCount - 1)
        }
      }),
      markAllAsRead: () => set((s) => {
        s.notifications.forEach((n) => { n.read = true })
        s.unreadCount = 0
      }),
      setOpen:       (v) => set((s) => { s.isOpen = v }),
    })),
    {
      name: 'worth-notifications',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (s) => ({
        isPushEnabled:    s.isPushEnabled,
        pushToken:        s.pushToken,
        permissionStatus: s.permissionStatus,
      }),
    }
  )
)

export const useNotifications     = () => useNotificationsStore((s) => s.notifications)
export const useUnreadCount       = () => useNotificationsStore((s) => s.unreadCount)
export const useNotificationsOpen = () => useNotificationsStore((s) => s.isOpen)
export const useIsPushEnabled     = () => useNotificationsStore((s) => s.isPushEnabled)
export const usePermissionStatus  = () => useNotificationsStore((s) => s.permissionStatus)
