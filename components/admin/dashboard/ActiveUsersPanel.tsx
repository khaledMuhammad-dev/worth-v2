'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { useActiveUsersQuery } from '@/hooks/queries/useActiveUsersQuery'
import { useCurrentUser } from '@/stores/auth.store'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import {
  computePresenceStatus,
  PRESENCE_STATUS_TICK_MS,
  type PresenceStatus,
  type PresenceUser,
} from '@/lib/presence'

const STATUS_STYLES: Record<PresenceStatus, string> = {
  active: 'bg-emerald-500',
  idle:   'bg-amber-400',
}

export function ActiveUsersPanel() {
  const { t } = useTranslation('admin')
  const currentUser = useCurrentUser()
  const { data: users = [], isLoading } = useActiveUsersQuery()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), PRESENCE_STATUS_TICK_MS)
    return () => clearInterval(id)
  }, [])

  const visibleUsers = useMemo(() => {
    return users
      .filter(u => u.uid !== currentUser?.uid)
      .map((user): PresenceUser | null => {
        const status = computePresenceStatus(
          user.lastInteractionAt,
          user.lastSeenAt,
          now
        )
        if (!status) return null
        return { ...user, status }
      })
      .filter((u): u is PresenceUser => u !== null)
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'active' ? -1 : 1
        return (
          new Date(b.lastInteractionAt).getTime() -
          new Date(a.lastInteractionAt).getTime()
        )
      })
  }, [users, currentUser?.uid, now])

  return (
    <Card className="p-5 dark:bg-sop-surface dark:border-sop-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold dark:text-sop-foreground">{t('dashboard.activeNow')}</h3>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground dark:text-sop-muted">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {t('dashboard.statusActive')}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            {t('dashboard.statusIdle')}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-wrap gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-36 rounded-lg" />
          ))}
        </div>
      ) : visibleUsers.length === 0 ? (
        <p className="text-sm text-muted-foreground dark:text-sop-muted text-center py-4">
          {t('dashboard.noActiveUsers')}
        </p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {visibleUsers.map(user => (
            <div
              key={user.uid}
              className="flex items-center gap-2.5 rounded-lg border border-border dark:border-sop-border px-3 py-2 min-w-[140px]"
            >
              <div className="relative shrink-0">
                <AvatarWithFallback
                  src={user.photoURL}
                  name={user.displayName}
                  email={user.email}
                  size="sm"
                />
                <span
                  className={cn(
                    'absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-background dark:ring-sop-surface transition-colors duration-300',
                    STATUS_STYLES[user.status]
                  )}
                  title={user.status === 'active' ? t('dashboard.statusActive') : t('dashboard.statusIdle')}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate dark:text-sop-foreground">
                  {user.displayName}
                </p>
                <p className="text-[10px] text-muted-foreground dark:text-sop-muted truncate">
                  {t(`users.${user.role}`, { defaultValue: user.role })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
