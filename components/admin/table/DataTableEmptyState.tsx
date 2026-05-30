import { FileX, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DataTableEmptyStateProps {
  isFiltered:   boolean
  title?:       string
  description?: string
  onReset?:     () => void
}

export function DataTableEmptyState({ isFiltered, title, description, onReset }: DataTableEmptyStateProps) {
  const Icon = isFiltered ? SearchX : FileX

  return (
    <tr>
      <td colSpan={100}>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-muted dark:bg-sop-elevated p-4 mb-4">
            <Icon className="h-8 w-8 text-muted-foreground dark:text-sop-muted" />
          </div>
          <p className="text-base font-medium dark:text-sop-foreground mb-1">
            {title ?? (isFiltered ? 'No results found' : 'No data')}
          </p>
          <p className="text-sm text-muted-foreground dark:text-sop-muted max-w-xs">
            {description ?? (isFiltered ? 'Try adjusting your filters.' : 'Nothing here yet.')}
          </p>
          {isFiltered && onReset && (
            <Button variant="secondary" size="sm" className="mt-4" onClick={onReset}>
              Clear filters
            </Button>
          )}
        </div>
      </td>
    </tr>
  )
}
