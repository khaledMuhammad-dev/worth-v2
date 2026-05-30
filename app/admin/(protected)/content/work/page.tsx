'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/admin/table/DataTable'
import { DataTableColumnHeader } from '@/components/admin/table/DataTableColumnHeader'
import { DataTableRowActions } from '@/components/admin/table/DataTableRowActions'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Plus, Trash2, Pencil, Star } from 'lucide-react'
import { useWorkProjectsQuery } from '@/hooks/queries/useWorkProjectsQuery'
import { authFetch } from '@/lib/auth/token'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import type { WorkProject } from '@/schemas/work-project.schema'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { filterRowActions } from '@/components/admin/table/DataTableRowActions'

export default function WorkProjectsPage() {
  const { t } = useTranslation('admin')
  const router = useRouter()
  const qc = useQueryClient()
  const canUpdate = useCan(PERMISSIONS.CONTENT_WORK_EDIT)
  const canDelete = useCan(PERMISSIONS.CONTENT_WORK_EDIT)

  const [search, setSearch] = useState('')
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const { data: projects = [], isLoading } = useWorkProjectsQuery()

  async function handleDelete() {
    if (!deleteSlug) return
    setIsDeleting(true)
    try {
      const res = await authFetch(`/api/admin/work/${deleteSlug}`, { method: 'DELETE' })
      if (res.ok) {
        qc.invalidateQueries({ queryKey: queryKeys.workProjects.all })
        toast.success(t('work.deleted'))
      } else {
        toast.error(t('common.error'))
      }
    } finally {
      setIsDeleting(false)
      setDeleteSlug(null)
    }
  }

  const columns: ColumnDef<WorkProject>[] = [
    {
      id: 'thumbnail',
      enableSorting: false,
      header: t('work.thumbnail'),
      cell: ({ row }) => row.original.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.original.thumbnailUrl} alt="" className="h-10 w-14 object-cover rounded" />
      ) : (
        <div className="h-10 w-14 rounded bg-muted dark:bg-sop-elevated" />
      ),
    },
    {
      accessorKey: 'titleEN',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('work.titleEN')} />,
      cell: ({ row }) => (
        <p className="font-medium text-sm max-w-[200px] truncate dark:text-sop-foreground">
          {row.original.titleEN}
        </p>
      ),
    },
    {
      accessorKey: 'titleAR',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('work.titleAR')} />,
      cell: ({ row }) => (
        <p className="text-sm max-w-[150px] truncate font-arabic dark:text-sop-foreground" dir="rtl">
          {row.original.titleAR}
        </p>
      ),
    },
    {
      accessorKey: 'year',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('work.year')} />,
      cell: ({ row }) => <span className="text-sm dark:text-sop-foreground">{row.original.year}</span>,
    },
    {
      accessorKey: 'featured',
      header: t('work.featured'),
      cell: ({ row }) => row.original.featured ? (
        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
      ) : (
        <span className="text-muted-foreground dark:text-sop-muted">—</span>
      ),
    },
    {
      accessorKey: 'isActive',
      header: t('work.status'),
      cell: ({ row }) => (
        <StatusBadge status={row.original.isActive ? 'active' : 'inactive'} />
      ),
    },
    {
      id: 'translation',
      header: t('common.translationBadge'),
      cell: ({ row }) => (
        <TranslationBadge enValue={row.original.titleEN} arValue={row.original.titleAR} />
      ),
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <DataTableRowActions
          actions={filterRowActions([
            canUpdate && {
              label: t('common.edit'),
              icon: Pencil,
              onClick: () => router.push(`/admin/content/work/${row.original.slug}`),
            },
            canDelete && {
              label: t('common.delete'),
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => setDeleteSlug(row.original.slug),
              separator: true,
            },
          ])}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('work.title')}>
        <Can permission={PERMISSIONS.CONTENT_WORK_EDIT}>
          <Button onClick={() => router.push('/admin/content/work/new')}>
            <Plus className="h-4 w-4 me-2" />
            {t('work.newProject')}
          </Button>
        </Can>
      </PageHeader>

      <DataTable
        tableId="work-projects"
        columns={columns}
        data={projects}
        isLoading={isLoading}
        totalCount={projects.length}
        onRowClick={(p) => router.push(`/admin/content/work/${p.slug}`)}
        onSearchChange={setSearch}
        externalSearch={search}
        searchPlaceholder={`${t('common.search')} projects...`}
      />

      <ConfirmDialog
        open={!!deleteSlug}
        onOpenChange={(o) => !o && setDeleteSlug(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  )
}
