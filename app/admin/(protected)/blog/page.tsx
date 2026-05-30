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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2, Eye, Pencil, Globe, GlobeLock } from 'lucide-react'
import { useBlogListQuery } from '@/hooks/queries/useBlogQuery'
import { useDeleteBlogPost } from '@/hooks/mutations/useDeleteBlogPost'
import { useBulkBlogAction } from '@/hooks/mutations/useBulkBlogAction'
import { useTableParams } from '@/hooks/useTableParams'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { filterRowActions } from '@/components/admin/table/DataTableRowActions'
import { filterBulkActions } from '@/components/admin/table/DataTableBulkActions'
import { formatCairo } from '@/lib/utils/timezone'
import type { BlogMeta } from '@/schemas/blog.schema'

const DEFAULTS = { page: 1, pageSize: 10, search: '', sort: '', status: 'all' }

export default function BlogListPage() {
  const { t } = useTranslation('admin')
  const router = useRouter()

  const { params, setParams, parseSortParam, serializeSortState } = useTableParams(DEFAULTS)
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null)

  const { data, isLoading } = useBlogListQuery({
    page:     params.page,
    pageSize: params.pageSize,
    search:   params.search || undefined,
    sort:     params.sort   || undefined,
    status:   params.status === 'all' ? undefined : params.status,
  })
  const deleteMutation = useDeleteBlogPost()
  const bulkMutation   = useBulkBlogAction()

  const canCreate  = useCan(PERMISSIONS.BLOG_CREATE)
  const canView    = useCan(PERMISSIONS.BLOG_VIEW)
  const canUpdate  = useCan(PERMISSIONS.BLOG_UPDATE)
  const canDelete  = useCan(PERMISSIONS.BLOG_DELETE)
  const canPublish = useCan(PERMISSIONS.BLOG_PUBLISH)

  const columns: ColumnDef<BlogMeta>[] = [
    {
      id: 'cover',
      enableHiding: true,
      enableSorting: false,
      header: 'Cover',
      cell: ({ row }) => row.original.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.original.coverUrl} alt="" className="h-10 w-14 object-cover rounded" onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')} />
      ) : (
        <div className="h-10 w-14 rounded bg-muted dark:bg-sop-elevated" />
      ),
    },
    {
      accessorKey: 'titleEN',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('blog.titleEN')} />,
      cell: ({ row }) => (
        <p className="font-medium text-sm max-w-[200px] truncate dark:text-sop-foreground">
          {row.original.titleEN}
        </p>
      ),
    },
    {
      accessorKey: 'titleAR',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('blog.titleAR')} />,
      cell: ({ row }) => (
        <p className="text-sm max-w-[150px] truncate font-arabic dark:text-sop-foreground" dir="rtl">
          {row.original.titleAR}
        </p>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('blog.status')} />,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'author',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('blog.author')} />,
      cell: ({ row }) => (
        <span className="text-sm dark:text-sop-foreground">{row.original.author}</span>
      ),
    },
    {
      accessorKey: 'publishedAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('blog.publishedAt')} />,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground dark:text-sop-muted">
          {row.original.publishedAt ? formatCairo(row.original.publishedAt, 'MMM d, yyyy') : '—'}
        </span>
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
              onClick: () => router.push(`/admin/blog/${row.original.slug}`),
            },
            canView && {
              label: 'Revisions',
              icon: Eye,
              onClick: () => router.push(`/admin/blog/${row.original.slug}/revisions`),
            },
            canDelete && {
              label: t('blog.delete') ?? t('common.delete'),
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
      <PageHeader title={t('blog.title')}>
        <Can permission={PERMISSIONS.BLOG_CREATE}>
          <Button onClick={() => router.push('/admin/blog/new')}>
            <Plus className="h-4 w-4 me-2" />
            {t('blog.newPost')}
          </Button>
        </Can>
      </PageHeader>

      <DataTable
        tableId="blog"
        columns={columns}
        data={data?.posts ?? []}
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
        onRowClick={(p) => router.push(`/admin/blog/${p.slug}`)}
        searchPlaceholder={`${t('common.search')} posts...`}
        filterChildren={
          <Select
            value={params.status}
            onValueChange={(v) => setParams({ status: v })}
          >
            <SelectTrigger className="h-9 w-36">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="draft">{t('blog.draft')}</SelectItem>
              <SelectItem value="published">{t('blog.published')}</SelectItem>
              <SelectItem value="scheduled">{t('blog.scheduled')}</SelectItem>
            </SelectContent>
          </Select>
        }
        bulkActions={filterBulkActions([
          canPublish && {
            label: t('blog.bulkPublish'),
            icon: Globe,
            onClick: () => {},
          },
          canPublish && {
            label: t('blog.bulkUnpublish'),
            icon: GlobeLock,
            onClick: () => {},
          },
          canDelete && {
            label: t('blog.bulkDelete'),
            icon: Trash2,
            isDestructive: true,
            onClick: () => {},
          },
        ])}
      />

      <ConfirmDialog
        open={!!deleteSlug}
        onOpenChange={(o) => !o && setDeleteSlug(null)}
        onConfirm={() => {
          if (deleteSlug) {
            deleteMutation.mutate(deleteSlug, { onSettled: () => setDeleteSlug(null) })
          }
        }}
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}
