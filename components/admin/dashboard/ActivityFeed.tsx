'use client'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useActivityQuery } from '@/hooks/queries/useActivityQuery'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { formatRelative } from '@/lib/utils/timezone'
import { useTranslation } from 'react-i18next'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'

export function ActivityFeed() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useActivityQuery({ pageSize: 10 })

  return (
    <Card className="p-5 dark:bg-sop-surface dark:border-sop-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold dark:text-sop-foreground">{t('dashboard.recentActivity')}</h3>
        <Link href="/admin/activity" className="text-xs text-primary hover:underline">
          {t('dashboard.viewAllActivity')}
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-2.5 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : data?.entries?.length === 0 ? (
        <p className="text-sm text-muted-foreground dark:text-sop-muted text-center py-4">
          {t('activity.noActivity')}
        </p>
      ) : (
        <div className="space-y-3">
          {(data?.entries ?? []).slice(0, 8).map((entry: Record<string, unknown>, i: number) => (
            <div key={i} className="flex items-start gap-3">
              <AvatarWithFallback
                src={entry.userPhotoURL as string}
                name={entry.userDisplayName as string}
                email={entry.userEmail as string}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm dark:text-sop-foreground">
                  <span className="font-medium">{entry.userDisplayName as string}</span>
                  {' '}
                  <span className="text-muted-foreground dark:text-sop-muted">{(entry.action as string)?.replace(/_/g, ' ')}</span>
                  {typeof entry.resourceTitle === 'string' && entry.resourceTitle && (
                    <span className="font-medium"> &ldquo;{entry.resourceTitle}&rdquo;</span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground dark:text-sop-subtle">
                  {formatRelative(entry.createdAt as string)}
                </p>
              </div>
              <StatusBadge status={entry.severity as string} className="shrink-0" />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
