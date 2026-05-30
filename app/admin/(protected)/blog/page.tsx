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
import { formatCairo } from '@/lib/utils/timezone'
import type { BlogMeta } from '@/schemas/blog.schema'

export default function BlogListPage() {
  const { t } = useTranslation('admin')
  const router = useRouter()

  const [page, setPage]         = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('all')
  const [deleteSlug, setDeleteSlug] = useState<string | null>(null)

  const { data, isLoading } = useBlogListQuery({
    page,
    pageSize,
    search,
    status: status === 'all' ? undefined : status,
  })
  const deleteMutation = useDeleteBlogPost()
  const bulkMutation   = useBulkBlogAction()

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
          actions={[
            {
              label: t('common.edit'),
              icon: Pencil,
              onClick: () => router.push(`/admin/blog/${row.original.slug}`),
            },
            {
              label: 'Revisions',
              icon: Eye,
              onClick: () => router.push(`/admin/blog/${row.original.slug}/revisions`),
            },
            {
              label: t('blog.delete') ?? t('common.delete'),
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => setDeleteSlug(row.original.slug),
              separator: true,
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('blog.title')}>
        <Button onClick={() => router.push('/admin/blog/new')}>
          <Plus className="h-4 w-4 me-2" />
          {t('blog.newPost')}
        </Button>
      </PageHeader>

      <DataTable
        tableId="blog"
        columns={columns}
        data={data?.posts ?? []}
        isLoading={isLoading}
        totalCount={data?.totalCount ?? 0}
        pageCount={data?.pageCount ?? 1}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSearchChange={setSearch}
        externalSearch={search}
        onRowClick={(p) => router.push(`/admin/blog/${p.slug}`)}
        searchPlaceholder={`${t('common.search')} posts...`}
        filterChildren={
          <Select value={status} onValueChange={setStatus}>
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
        bulkActions={[
          {
            label: t('blog.bulkPublish'),
            icon: Globe,
            onClick: () => {},
          },
          {
            label: t('blog.bulkUnpublish'),
            icon: GlobeLock,
            onClick: () => {},
          },
          {
            label: t('blog.bulkDelete'),
            icon: Trash2,
            isDestructive: true,
            onClick: () => {},
          },
        ]}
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
