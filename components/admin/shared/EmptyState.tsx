import { FileX, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  title:        string
  description?: string
  icon?:        'file' | 'search'
  action?:      { label: string; onClick: () => void }
  className?:   string
}

export function EmptyState({ title, description, icon = 'file', action, className }: EmptyStateProps) {
  const Icon = icon === 'search' ? SearchX : FileX

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      <div className="rounded-full bg-muted dark:bg-sop-elevated p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground dark:text-sop-muted" />
      </div>
      <h3 className="text-lg font-semibold mb-1 dark:text-sop-foreground">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground dark:text-sop-muted max-w-sm mb-4">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  )
}
