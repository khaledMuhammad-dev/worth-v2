'use client'

import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'

interface StatusBadgeProps {
  status:    string
  className?: string
}

const STATUS_STYLES: Record<string, string> = {
  published: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  active:    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  draft:     'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300',
  inactive:  'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300',
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  warning:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  critical:  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  info:      'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  super_admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  admin:     'bg-primary/10 text-primary dark:bg-primary/20',
  editor:    'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  viewer:    'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300',
  new:         'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  contacted:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  converted:   'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  rejected:    'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  no_answer:   'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300',
  rescheduled: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
}

const STATUS_LABEL_KEYS: Record<string, string> = {
  published:   'blog.published',
  draft:       'blog.draft',
  scheduled:   'blog.scheduled',
  active:      'users.active',
  inactive:    'users.inactive',
  super_admin: 'users.super_admin',
  admin:       'users.admin',
  editor:      'users.editor',
  viewer:      'users.viewer',
  new:         'contacts.statuses.new',
  contacted:   'contacts.statuses.contacted',
  converted:   'contacts.statuses.converted',
  rejected:    'contacts.statuses.rejected',
  no_answer:   'contacts.statuses.no_answer',
  rescheduled: 'contacts.statuses.rescheduled',
  info:        'activity.info',
  warning:     'activity.warning',
  critical:    'activity.critical',
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation('admin')
  const key = status.toLowerCase()
  const style = STATUS_STYLES[key] ?? STATUS_STYLES.info
  const labelKey = STATUS_LABEL_KEYS[key]
  const label = labelKey ? t(labelKey) : status.replace(/_/g, ' ')

  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      style,
      className
    )}>
      {label}
    </span>
  )
}
