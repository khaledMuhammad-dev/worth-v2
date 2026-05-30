import { Skeleton } from '@/components/ui/skeleton'

export function DataTableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-xl border dark:border-sop-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-4 p-3 bg-muted/50 dark:bg-sop-elevated/50 border-b dark:border-sop-border">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 border-b last:border-0 dark:border-sop-border">
          <Skeleton className="h-4 w-4 rounded" />
          {Array.from({ length: cols - 1 }).map((_, j) => (
            <Skeleton key={j} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}
