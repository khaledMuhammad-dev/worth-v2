'use client'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTranslation } from 'react-i18next'

interface DataTablePaginationProps {
  page:           number
  pageSize:       number
  totalCount:     number
  pageCount:      number
  onPageChange:   (page: number) => void
  onSizeChange:   (size: number) => void
}

export function DataTablePagination({
  page, pageSize, totalCount, pageCount, onPageChange, onSizeChange
}: DataTablePaginationProps) {
  const { t } = useTranslation('admin')

  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const to   = Math.min(page * pageSize, totalCount)

  return (
    <div className="flex items-center justify-between gap-4 py-3 px-1">
      <p className="text-sm text-muted-foreground dark:text-sop-muted whitespace-nowrap">
        {t('common.showing', { from, to, total: totalCount })}
      </p>

      <div className="flex items-center gap-2">
        <Select
          value={String(pageSize)}
          onValueChange={(v) => onSizeChange(Number(v))}
        >
          <SelectTrigger className="h-8 w-[70px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[10, 25, 50, 100].map((s) => (
              <SelectItem key={s} value={String(s)}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => onPageChange(1)} disabled={page === 1}
          >
            <ChevronsLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => onPageChange(page - 1)} disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </Button>

          <span className="text-sm px-2 dark:text-sop-foreground">
            {page} / {Math.max(1, pageCount)}
          </span>

          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => onPageChange(page + 1)} disabled={page >= pageCount}
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
          <Button
            variant="ghost" size="icon" className="h-8 w-8"
            onClick={() => onPageChange(pageCount)} disabled={page >= pageCount}
          >
            <ChevronsRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </div>
      </div>
    </div>
  )
}
