import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { type LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title:        string
  value:        number | string
  subtitle?:    string
  icon?:        LucideIcon
  trend?:       { value: number; label: string }
  isLoading?:   boolean
  className?:   string
}

export function StatsCard({ title, value, subtitle, icon: Icon, isLoading, className }: StatsCardProps) {
  if (isLoading) {
    return (
      <Card className="p-5 dark:bg-sop-surface dark:border-sop-border">
        <Skeleton className="h-4 w-24 mb-3" />
        <Skeleton className="h-8 w-16 mb-2" />
        <Skeleton className="h-3 w-32" />
      </Card>
    )
  }

  return (
    <Card className={cn('p-5 dark:bg-sop-surface dark:border-sop-border', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground dark:text-sop-muted mb-1">{title}</p>
          <p className="text-3xl font-bold dark:text-sop-foreground">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground dark:text-sop-subtle mt-1">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="rounded-lg bg-primary/10 dark:bg-sop-purple/15 p-2.5">
            <Icon className="h-5 w-5 text-primary dark:text-sop-purple" />
          </div>
        )}
      </div>
    </Card>
  )
}
