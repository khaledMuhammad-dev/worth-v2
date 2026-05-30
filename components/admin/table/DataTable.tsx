'use client'
import { useState, useMemo, useCallback, useEffect } from 'react'
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel,
  getPaginationRowModel, flexRender,
  type ColumnDef, type SortingState, type ColumnFiltersState,
  type RowSelectionState, type Updater,
} from '@tanstack/react-table'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { DataTableToolbar } from './DataTableToolbar'
import { DataTablePagination } from './DataTablePagination'
import { DataTableBulkActions, type BulkAction } from './DataTableBulkActions'
import { DataTableSkeleton } from './DataTableSkeleton'
import { DataTableEmptyState } from './DataTableEmptyState'
import { useTableStore, EMPTY_COLUMN_VISIBILITY } from '@/stores/table.store'

const DENSITY_CLASS = {
  compact:     'py-1.5',
  comfortable: 'py-3',
  spacious:    'py-5',
}

interface DataTableProps<TData> {
  tableId:          string
  columns:          ColumnDef<TData, unknown>[]
  data:             TData[]
  isLoading?:       boolean
  totalCount?:      number
  pageCount?:       number
  page?:            number
  pageSize?:        number
  onPageChange?:    (page: number) => void
  onPageSizeChange?: (size: number) => void
  onRowClick?:       (row: TData) => void
  bulkActions?:      BulkAction[]
  searchPlaceholder?: string
  emptyTitle?:       string
  emptyDescription?: string
  filterChildren?:   React.ReactNode
  onSearchChange?:   (q: string) => void
  externalSearch?:   string
  sorting?:          SortingState
  onSortingChange?:  (sorting: SortingState) => void
}

export function DataTable<TData>({
  tableId, columns, data, isLoading = false,
  totalCount = 0, pageCount = 1, page = 1, pageSize = 10,
  onPageChange, onPageSizeChange, onRowClick, bulkActions,
  searchPlaceholder, emptyTitle, emptyDescription, filterChildren,
  onSearchChange, externalSearch,
  sorting: controlledSorting, onSortingChange,
}: DataTableProps<TData>) {
  const [internalSorting, setInternalSorting] = useState<SortingState>([])
  const sorting = controlledSorting ?? internalSorting
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const colVisibility = useTableStore((s) => s.columnVisibility[tableId] ?? EMPTY_COLUMN_VISIBILITY)
  const density       = useTableStore((s) => s.density[tableId] ?? 'comfortable')

  const searchValue = externalSearch !== undefined ? externalSearch : globalFilter

  useEffect(() => {
    if (externalSearch !== undefined) {
      setGlobalFilter(externalSearch)
    }
  }, [externalSearch])

  const selectionColumn: ColumnDef<TData, unknown> = {
    id: '__select__',
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(v) => row.toggleSelected(!!v)}
        onClick={(e) => e.stopPropagation()}
        aria-label="Select row"
      />
    ),
    size: 40,
  }

  const allColumns = useMemo(
    () => (bulkActions?.length ? [selectionColumn, ...columns] : columns),
    [columns, bulkActions?.length]
  )

  const table = useReactTable({
    data,
    columns: allColumns,
    getCoreRowModel:       getCoreRowModel(),
    getSortedRowModel:     getSortedRowModel(),
    getFilteredRowModel:   getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      rowSelection,
      columnVisibility: colVisibility,
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater
      if (!controlledSorting) setInternalSorting(next)
      onSortingChange?.(next)
    },
    onColumnFiltersChange:  setColumnFilters,
    onGlobalFilterChange:   setGlobalFilter,
    onRowSelectionChange:   setRowSelection,
    manualPagination:       !!onPageChange,
    pageCount:              pageCount,
  })

  const selectedCount = Object.keys(rowSelection).length
  const selectedRows  = table.getSelectedRowModel().rows.map((r) => r.original)

  function handleSearch(v: string) {
    if (onSearchChange) {
      onSearchChange(v)
    } else {
      setGlobalFilter(v)
    }
  }

  function clearSelection() {
    setRowSelection({})
  }

  const mappedBulkActions: BulkAction[] = (bulkActions ?? []).map((a) => ({
    ...a,
    onClick: () => { a.onClick(); clearSelection() },
  }))

  if (isLoading) return <DataTableSkeleton rows={5} cols={Math.min(allColumns.length, 6)} />

  const isFiltered = searchValue.length > 0 || columnFilters.length > 0

  return (
    <div>
      <DataTableToolbar
        table={table}
        tableId={tableId}
        searchValue={searchValue}
        onSearch={handleSearch}
        placeholder={searchPlaceholder}
      >
        {filterChildren}
      </DataTableToolbar>

      {bulkActions && (
        <DataTableBulkActions
          selectedCount={selectedCount}
          actions={mappedBulkActions}
          onClear={clearSelection}
        />
      )}

      <div className="rounded-xl border dark:border-sop-border overflow-hidden bg-white dark:bg-sop-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 dark:bg-sop-elevated/60 border-b dark:border-sop-border">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-3 py-2 text-start text-xs font-semibold text-muted-foreground dark:text-sop-muted uppercase tracking-wide whitespace-nowrap"
                      style={{ width: header.column.getSize() }}
                    >
                      {!header.isPlaceholder && flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y dark:divide-sop-border/50">
              {table.getRowModel().rows.length === 0 ? (
                <DataTableEmptyState
                  isFiltered={isFiltered}
                  title={emptyTitle}
                  description={emptyDescription}
                  onReset={() => { setColumnFilters([]); handleSearch('') }}
                />
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    className={cn(
                      'transition-colors hover:bg-muted/50 dark:hover:bg-sop-hover',
                      onRowClick && 'cursor-pointer',
                      row.getIsSelected() && 'bg-primary/5 dark:bg-sop-purple/10'
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className={cn(
                          'px-3 dark:text-sop-foreground',
                          DENSITY_CLASS[density]
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(onPageChange || data.length > 0) && (
        <DataTablePagination
          page={onPageChange ? page : table.getState().pagination.pageIndex + 1}
          pageSize={onPageChange ? pageSize : table.getState().pagination.pageSize}
          totalCount={onPageChange ? totalCount : table.getFilteredRowModel().rows.length}
          pageCount={onPageChange ? pageCount : table.getPageCount()}
          onPageChange={onPageChange ?? ((p) => table.setPageIndex(p - 1))}
          onSizeChange={onPageSizeChange ?? ((s) => table.setPageSize(s))}
        />
      )}
    </div>
  )
}
