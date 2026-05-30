'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/admin/table/DataTable'
import { DataTableColumnHeader } from '@/components/admin/table/DataTableColumnHeader'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useActivityQuery } from '@/hooks/queries/useActivityQuery'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { useTableParams } from '@/hooks/useTableParams'
import { formatCairo } from '@/lib/utils/timezone'
import { authFetch } from '@/lib/auth/token'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'

const DEFAULTS = { page: 1, pageSize: 25, search: '', sort: '' }

export default function ActivityPage() {
  const { t }  = useTranslation('admin')

  const { params, setParams, parseSortParam, serializeSortState } = useTableParams(DEFAULTS)
  const [selectedEntry, setSelectedEntry] = useState<Record<string, unknown> | null>(null)
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)

  const { data, isLoading } = useActivityQuery({
    page:     params.page,
    pageSize: params.pageSize,
    search:   params.search || undefined,
    sort:     params.sort   || undefined,
  })
  const qc = useQueryClient()

  async function handleClearOld() {
    const res = await authFetch('/api/admin/activity/old', { method: 'DELETE' })
    if (res.ok) {
      qc.invalidateQueries({ queryKey: queryKeys.activity.all })
      toast.success(t('activity.cleared'))
    }
    setClearConfirmOpen(false)
  }

  const columns: ColumnDef<Record<string, unknown>>[] = [
    {
      accessorKey: 'createdAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('activity.timestamp')} />,
      cell: ({ row }) => (
        <span className="text-xs font-mono text-muted-foreground dark:text-sop-muted whitespace-nowrap">
          {row.original.createdAt ? formatCairo(row.original.createdAt as string) : ''}
        </span>
      ),
    },
    {
      id: 'user',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('activity.user')} />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <AvatarWithFallback
            src={row.original.userPhotoURL as string}
            name={row.original.userDisplayName as string}
            email={row.original.userEmail as string}
            size="sm"
          />
          <div>
            <p className="text-xs font-medium dark:text-sop-foreground">{row.original.userDisplayName as string}</p>
            <p className="text-[10px] text-muted-foreground dark:text-sop-muted">{row.original.userRole as string}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'action',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('activity.action')} />,
      cell: ({ row }) => (
        <span className="text-sm font-mono dark:text-sop-foreground">
          {(row.original.action as string)?.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      accessorKey: 'resource',
      header: t('activity.resource'),
      cell: ({ row }) => (
        <span className="text-sm dark:text-sop-foreground">{row.original.resource as string}</span>
      ),
    },
    {
      accessorKey: 'severity',
      header: t('activity.severity'),
      cell: ({ row }) => <StatusBadge status={row.original.severity as string} />,
    },
  ]

  return (
    <div>
      <PageHeader title={t('activity.title')}>
        <Can permission={PERMISSIONS.ACTIVITY_DELETE}>
          <Button
            variant="secondary"
            size="sm"
            className="text-red-600 dark:text-red-400"
            onClick={() => setClearConfirmOpen(true)}
          >
            <Trash2 className="h-4 w-4 me-1.5" />
            {t('activity.clearOld')}
          </Button>
        </Can>
      </PageHeader>

      <DataTable
        tableId="activity"
        columns={columns}
        data={data?.entries ?? []}
        isLoading={isLoading}
        totalCount={data?.totalCount ?? 0}
        pageCount={data?.pageCount ?? 1}
        page={params.page}
        pageSize={params.pageSize}
        onPageChange={(p) => setParams({ page: p })}
        onPageSizeChange={(s) => setParams({ pageSize: s })}
        onSearchChange={(q) => setParams({ search: q })}
        externalSearch={params.search}
        sorting={parseSortParam(params.sort)}
        onSortingChange={(s) => setParams({ sort: serializeSortState(s) })}
        onRowClick={(entry) => setSelectedEntry(entry)}
        searchPlaceholder={`${t('common.search')} activity...`}
      />

      <Sheet open={!!selectedEntry} onOpenChange={(o) => !o && setSelectedEntry(null)}>
        <SheetContent className="w-96 dark:bg-sop-surface dark:border-sop-border">
          <SheetHeader>
            <SheetTitle className="dark:text-sop-foreground">{t('activity.viewDiff')}</SheetTitle>
          </SheetHeader>
          {selectedEntry && (
            <div className="mt-4 space-y-3">
              {Object.entries(selectedEntry).map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground dark:text-sop-muted mb-1">{k}</p>
                  <pre className="text-xs bg-muted dark:bg-sop-bg rounded p-2 overflow-auto max-h-32">
                    {typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={clearConfirmOpen}
        onOpenChange={setClearConfirmOpen}
        title={t('activity.clearConfirm')}
        description={t('activity.clearDesc')}
        onConfirm={handleClearOld}
      />
    </div>
  )
}
