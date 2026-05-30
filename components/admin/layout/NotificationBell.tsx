'use client'

import { Bell } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  useNotifications,
  useUnreadCount,
  useNotificationsOpen,
  useNotificationsStore,
} from '@/stores/notifications.store'
import { useAdminLanguage } from '@/stores/ui.store'
import { authFetch } from '@/lib/auth/token'
import { useRealtimeNotifications } from '@/hooks/useRealtimeNotifications'
import { NotificationItem } from './NotificationItem'

export function NotificationBell() {
  const { t } = useTranslation('admin')
  const notifications = useNotifications()
  const unreadCount = useUnreadCount()
  const isOpen = useNotificationsOpen()
  const locale = useAdminLanguage()
  const { setIsOpen, markAllRead } = useNotificationsStore()

  useRealtimeNotifications()

  const handleOpen = () => setIsOpen(true)

  const handleClose = () => {
    setIsOpen(false)
    if (unreadCount > 0) {
      markAllRead()
      authFetch('/api/admin/notifications', {
        method: 'PUT',
        body:   JSON.stringify({}),
      }).catch(() => {})
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`${t('common.notifications')}${unreadCount > 0 ? ` — ${unreadCount}` : ''}`}
        className="relative p-2 rounded-lg transition-colors dark:hover:bg-sop-hover hover:bg-surface"
      >
        <Bell className="h-5 w-5 dark:text-sop-muted" />

        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key="badge"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold bg-primary text-white flex items-center justify-center leading-none"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <Sheet open={isOpen} onOpenChange={(open) => (open ? handleOpen() : handleClose())}>
        <SheetContent
          side={locale === 'ar' ? 'left' : 'right'}
          className="w-96 dark:bg-sop-surface dark:border-sop-border p-0"
        >
          <SheetHeader className="px-4 pt-4 pb-3 border-b dark:border-sop-border">
            <div className="flex items-center justify-between">
              <SheetTitle className="dark:text-sop-foreground">
                {t('common.notifications')}
                {unreadCount > 0 && (
                  <span className="ms-2 text-sm font-normal dark:text-sop-muted">
                    ({unreadCount})
                  </span>
                )}
              </SheetTitle>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    markAllRead()
                    authFetch('/api/admin/notifications', {
                      method: 'PUT',
                      body:   JSON.stringify({}),
                    }).catch(() => {})
                  }}
                  className="text-xs text-primary hover:underline"
                >
                  {t('common.markAllRead')}
                </button>
              )}
            </div>
          </SheetHeader>

          <div className="overflow-y-auto h-[calc(100vh-80px)]">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 gap-3">
                <Bell className="h-12 w-12 dark:text-sop-subtle opacity-30" />
                <p className="text-sm dark:text-sop-subtle">{t('common.noNotifications')}</p>
              </div>
            ) : (
              <ul className="divide-y dark:divide-sop-border">
                {notifications.map((n) => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    locale={locale}
                    onClose={() => setIsOpen(false)}
                  />
                ))}
              </ul>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
