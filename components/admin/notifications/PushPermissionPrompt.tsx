'use client'

import { useState, useEffect, useCallback } from 'react'
import { Bell, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  requestNotificationPermission,
  removeFCMToken,
} from '@/lib/fcm/client'
import {
  useNotificationsStore,
  usePermissionStatus,
  useIsPushEnabled,
} from '@/stores/notifications.store'
import { authFetch } from '@/lib/auth/token'

export function PushPermissionPrompt() {
  const { t } = useTranslation('admin')
  const permissionStatus = usePermissionStatus()
  const isPushEnabled = useIsPushEnabled()
  const { setPushEnabled, setPermissionStatus } = useNotificationsStore()

  const [isDismissed, setIsDismissed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleEnablePush = useCallback(async () => {
    setIsLoading(true)
    try {
      const result = await requestNotificationPermission()

      if (result.granted && result.token) {
        await authFetch('/api/admin/notifications/fcm-token', {
          method: 'POST',
          body:   JSON.stringify({ token: result.token }),
        })
        setPushEnabled(true, result.token)
        setPermissionStatus('granted')
      } else {
        setPermissionStatus(result.reason === 'denied' ? 'denied' : 'unknown')
      }
    } finally {
      setIsLoading(false)
    }
  }, [setPushEnabled, setPermissionStatus])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('Notification' in window)) {
      setPermissionStatus('not_supported')
      return
    }
    if (Notification.permission === 'granted' && !isPushEnabled) {
      handleEnablePush()
    } else if (Notification.permission === 'denied') {
      setPermissionStatus('denied')
    }
  }, [isPushEnabled, setPermissionStatus, handleEnablePush])

  if (isPushEnabled || permissionStatus === 'not_supported' || isDismissed) {
    return null
  }

  if (permissionStatus === 'denied') return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-4 end-4 z-50 max-w-sm w-full"
      >
        <div className="rounded-xl border p-4 shadow-lg dark:bg-sop-elevated dark:border-sop-border bg-white border-border">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-primary/10 dark:bg-sop-orange-dim">
              <Bell className="h-5 w-5 text-primary" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold dark:text-sop-foreground">
                {t('notifications.pushPromptTitle')}
              </p>
              <p className="text-xs dark:text-sop-muted text-muted-foreground mt-0.5">
                {t('notifications.pushPromptBody')}
              </p>

              <div className="flex gap-2 mt-3">
                <button
                  type="button"
                  onClick={handleEnablePush}
                  disabled={isLoading}
                  className="flex-1 text-xs font-semibold py-1.5 px-3 rounded-lg bg-primary text-white hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? t('notifications.enabling') : t('notifications.enable')}
                </button>
                <button
                  type="button"
                  onClick={() => setIsDismissed(true)}
                  className="text-xs py-1.5 px-3 rounded-lg dark:text-sop-muted text-muted-foreground dark:hover:bg-sop-hover hover:bg-surface transition-colors"
                >
                  {t('notifications.notNow')}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDismissed(true)}
              className="flex-shrink-0 dark:text-sop-subtle text-muted-foreground hover:text-foreground dark:hover:text-sop-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

export async function disablePushNotifications(): Promise<void> {
  const { pushToken, isPushEnabled, reset: resetNotifications } =
    useNotificationsStore.getState()

  if (isPushEnabled && pushToken) {
    try {
      await authFetch('/api/admin/notifications/fcm-token', {
        method: 'DELETE',
        body:   JSON.stringify({ token: pushToken }),
      })
      await removeFCMToken(pushToken)
    } catch {}
  }

  resetNotifications()
}
