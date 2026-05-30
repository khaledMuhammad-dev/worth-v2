'use client'
import { useState, useEffect, useRef } from 'react'
import { Search, Columns, LayoutGrid } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuCheckboxItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTranslation } from 'react-i18next'
import { type Table } from '@tanstack/react-table'
import { useTableStore } from '@/stores/table.store'
import { useDebouncedValue, SEARCH_DEBOUNCE_MS } from '@/hooks/useDebouncedValue'
import { cn } from '@/lib/utils'

type Density = 'compact' | 'comfortable' | 'spacious'

interface DataTableToolbarProps<TData> {
  table:        Table<TData>
  tableId:      string
  searchValue:  string
  onSearch:     (v: string) => void
  placeholder?: string
  children?:    React.ReactNode
}

export function DataTableToolbar<TData>({
  table, tableId, searchValue, onSearch, placeholder, children,
}: DataTableToolbarProps<TData>) {
  const { t } = useTranslation('admin')
  const { density, setDensity, setColumnVisibility } = useTableStore()

  const [inputValue, setInputValue] = useState(searchValue)
  const debouncedSearch = useDebouncedValue(inputValue, SEARCH_DEBOUNCE_MS)

  // Keep a stable ref so the effect below doesn't need onSearch as a dep.
  const onSearchRef = useRef(onSearch)
  useEffect(() => { onSearchRef.current = onSearch })

  useEffect(() => {
    setInputValue(searchValue)
  }, [searchValue])

  useEffect(() => {
    onSearchRef.current(debouncedSearch)
  }, [debouncedSearch])

  const currentDensity = density[tableId] ?? 'comfortable'

  const DENSITIES: { value: Density; label: string }[] = [
    { value: 'compact',     label: t('common.compact') },
    { value: 'comfortable', label: t('common.comfortable') },
    { value: 'spacious',    label: t('common.spacious') },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-sop-muted pointer-events-none" />
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder ?? t('common.search') + '...'}
          className="ps-9 h-9"
        />
      </div>

      {children}

      <div className="flex items-center gap-1 ms-auto">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-9 gap-1.5">
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline capitalize">{currentDensity}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t('common.density')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {DENSITIES.map((d) => (
              <DropdownMenuCheckboxItem
                key={d.value}
                checked={currentDensity === d.value}
                onCheckedChange={() => setDensity(tableId, d.value)}
              >
                {d.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-9 gap-1.5">
              <Columns className="h-4 w-4" />
              <span className="hidden sm:inline">{t('common.columns')}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>{t('common.columns')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  className="capitalize"
                  checked={col.getIsVisible()}
                  onCheckedChange={(v) => {
                    col.toggleVisibility(v)
                    setColumnVisibility(tableId, col.id, v)
                  }}
                >
                  {col.id.replace(/_/g, ' ')}
                </DropdownMenuCheckboxItem>
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={false}
              onCheckedChange={() => {
                table.resetColumnVisibility()
                useTableStore.getState().resetTable(tableId)
              }}
            >
              {t('common.reset')}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
