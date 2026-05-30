'use client'

import { useRouter } from 'next/navigation'
import { Mail, Phone, FileText, AlertCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'
import { useNotificationsStore, type AdminNotification } from '@/stores/notifications.store'
import { authFetch } from '@/lib/auth/token'
import { cn } from '@/lib/utils'

interface NotificationItemProps {
  notification: AdminNotification
  locale:       string
  onClose:      () => void
}

const TYPE_CONFIG = {
  contact: {
    icon:  Mail,
    color: 'text-blue-400',
    bg:    'dark:bg-blue-500/10 bg-blue-500/10',
    href:  '/admin/contacts',
  },
  booking: {
    icon:  Phone,
    color: 'text-green-400',
    bg:    'dark:bg-green-500/10 bg-green-500/10',
    href:  '/admin/contacts?mode=call',
  },
  blog: {
    icon:  FileText,
    color: 'text-primary',
    bg:    'dark:bg-sop-purple/10 bg-primary/10',
    href:  '/admin/blog',
  },
  system: {
    icon:  AlertCircle,
    color: 'text-amber-400',
    bg:    'dark:bg-amber-500/10 bg-amber-500/10',
    href:  '/admin',
  },
} as const

export function NotificationItem({ notification, locale, onClose }: NotificationItemProps) {
  const router = useRouter()
  const { markRead } = useNotificationsStore()

  const config = TYPE_CONFIG[notification.type] ?? TYPE_CONFIG.system
  const Icon = config.icon
  const dateLocale = locale === 'ar' ? ar : enUS

  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale:    dateLocale,
  })

  const handleClick = () => {
    if (!notification.read) {
      markRead(notification.id)
      authFetch('/api/admin/notifications', {
        method: 'PUT',
        body:   JSON.stringify({ notificationIds: [notification.id] }),
      }).catch(() => {})
    }

    const href = notification.resourceId
      ? `${config.href}?highlight=${notification.resourceId}`
      : config.href

    router.push(href)
    onClose()
  }

  return (
    <li>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'w-full text-left px-4 py-3 transition-colors',
          'dark:hover:bg-sop-hover hover:bg-surface',
          !notification.read && 'dark:bg-sop-surface/50 bg-primary/5'
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
              config.bg,
              config.color
            )}
          >
            <Icon className="h-4 w-4" />
          </div>

          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-sm dark:text-sop-foreground leading-snug',
                !notification.read && 'font-semibold'
              )}
            >
              {notification.title}
            </p>
            <p className="text-xs dark:text-sop-muted mt-0.5 line-clamp-2">
              {notification.body}
            </p>
            <p className="text-xs dark:text-sop-subtle mt-1">{timeAgo}</p>
          </div>

          {!notification.read && (
            <span className="flex-shrink-0 mt-1.5 w-2 h-2 rounded-full bg-primary" />
          )}
        </div>
      </button>
    </li>
  )
}
