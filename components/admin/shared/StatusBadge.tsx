import { cn } from '@/lib/utils'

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

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STATUS_STYLES[status.toLowerCase()] ?? STATUS_STYLES.info

  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
      style,
      className
    )}>
      {status}
    </span>
  )
}
