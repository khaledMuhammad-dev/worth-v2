'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import {
  requestNotificationPermission,
  removeFCMToken,
} from '@/lib/fcm/client'
import {
  useNotificationsStore,
  useIsPushEnabled,
  usePermissionStatus,
} from '@/stores/notifications.store'
import { authFetch } from '@/lib/auth/token'

export function NotificationSettings() {
  const { t } = useTranslation('admin')
  const isPushEnabled = useIsPushEnabled()
  const permissionStatus = usePermissionStatus()
  const { setPushEnabled, pushToken } = useNotificationsStore()
  const [isLoading, setIsLoading] = useState(false)

  return (
    <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4 mt-4">
      <h3 className="font-semibold dark:text-sop-foreground">{t('notifications.settingsTitle')}</h3>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium dark:text-sop-foreground">
            {t('notifications.browserPush')}
          </p>
          <p className="text-xs dark:text-sop-muted mt-0.5">
            {permissionStatus === 'denied'
              ? t('notifications.blockedHint')
              : isPushEnabled
                ? t('notifications.activeHint')
                : t('notifications.inactiveHint')}
          </p>
        </div>

        {permissionStatus === 'denied' ? (
          <span className="text-xs text-red-400 shrink-0">{t('notifications.blocked')}</span>
        ) : (
          <Switch
            checked={isPushEnabled}
            disabled={isLoading}
            onCheckedChange={async (checked) => {
              setIsLoading(true)
              try {
                if (checked) {
                  const result = await requestNotificationPermission()
                  if (result.granted && result.token) {
                    await authFetch('/api/admin/notifications/fcm-token', {
                      method: 'POST',
                      body:   JSON.stringify({ token: result.token }),
                    })
                    setPushEnabled(true, result.token)
                  }
                } else if (pushToken) {
                  await authFetch('/api/admin/notifications/fcm-token', {
                    method: 'DELETE',
                    body:   JSON.stringify({ token: pushToken }),
                  })
                  await removeFCMToken(pushToken)
                  setPushEnabled(false)
                }
              } finally {
                setIsLoading(false)
              }
            }}
          />
        )}
      </div>

      {isPushEnabled && (
        <div className="p-3 rounded-lg dark:bg-sop-bg border dark:border-sop-border">
          <p className="text-xs dark:text-sop-muted">{t('notifications.deviceActive')}</p>
        </div>
      )}
    </Card>
  )
}
