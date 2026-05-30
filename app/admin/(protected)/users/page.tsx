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
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Trash2, UserCheck, UserX, Eye } from 'lucide-react'
import { useUsersQuery } from '@/hooks/queries/useUsersQuery'
import { useDeleteUser } from '@/hooks/mutations/useDeleteUser'
import { useUpdateUser } from '@/hooks/mutations/useUpdateUser'
import { useBulkUsersAction } from '@/hooks/mutations/useBulkUsersAction'
import { formatRelative } from '@/lib/utils/timezone'
import type { AdminUser } from '@/lib/rbac/types'

export default function UsersPage() {
  const { t } = useTranslation('admin')
  const router = useRouter()

  const [page, setPage]         = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [search, setSearch]     = useState('')
  const [deleteUid, setDeleteUid] = useState<string | null>(null)

  const { data, isLoading } = useUsersQuery({ page, pageSize, search })
  const deleteUser   = useDeleteUser()
  const updateUser   = useUpdateUser()
  const bulkAction   = useBulkUsersAction()

  const columns: ColumnDef<AdminUser>[] = [
    {
      id: 'user',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('users.name')} />,
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <AvatarWithFallback src={row.original.photoURL} name={row.original.displayName} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-medium truncate dark:text-sop-foreground">{row.original.displayName}</p>
            <p className="text-xs text-muted-foreground dark:text-sop-muted truncate">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('users.role')} />,
      cell: ({ row }) => <StatusBadge status={row.original.role} />,
    },
    {
      accessorKey: 'isActive',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('users.status')} />,
      cell: ({ row }) => (
        <StatusBadge status={row.original.isActive ? 'active' : 'inactive'} />
      ),
    },
    {
      accessorKey: 'lastLoginAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('users.lastLogin')} />,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground dark:text-sop-muted">
          {row.original.lastLoginAt ? formatRelative(row.original.lastLoginAt) : t('users.neverLoggedIn')}
        </span>
      ),
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <DataTableRowActions
          actions={[
            {
              label: t('common.view'),
              icon: Eye,
              onClick: () => router.push(`/admin/users/${row.original.uid}`),
            },
            {
              label: t('common.edit'),
              icon: Pencil,
              onClick: () => router.push(`/admin/users/${row.original.uid}`),
            },
            {
              label: row.original.isActive ? t('users.deactivate') : t('users.activate'),
              icon: row.original.isActive ? UserX : UserCheck,
              onClick: () => updateUser.mutate({ uid: row.original.uid, data: { isActive: !row.original.isActive } }),
              separator: true,
            },
            {
              label: t('users.deleteUser'),
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => setDeleteUid(row.original.uid),
              separator: true,
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('users.title')}>
        <Button onClick={() => router.push('/admin/users/new')}>
          <Plus className="h-4 w-4 me-2" />
          {t('users.newUser')}
        </Button>
      </PageHeader>

      <DataTable
        tableId="users"
        columns={columns}
        data={data?.users ?? []}
        isLoading={isLoading}
        totalCount={data?.totalCount ?? 0}
        pageCount={data?.pageCount ?? 1}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSearchChange={setSearch}
        externalSearch={search}
        onRowClick={(u) => router.push(`/admin/users/${u.uid}`)}
        searchPlaceholder={`${t('common.search')} users...`}
        bulkActions={[
          {
            label: t('users.bulkActivate'),
            icon: UserCheck,
            onClick: () => {
              // bulk activate — called with selected rows from table
            },
          },
          {
            label: t('users.bulkDeactivate'),
            icon: UserX,
            onClick: () => {},
          },
          {
            label: t('users.bulkDelete'),
            icon: Trash2,
            isDestructive: true,
            onClick: () => {},
          },
        ]}
      />

      <ConfirmDialog
        open={!!deleteUid}
        onOpenChange={(o) => !o && setDeleteUid(null)}
        title={t('users.deleteUser')}
        onConfirm={() => {
          if (deleteUid) {
            deleteUser.mutate(deleteUid, { onSettled: () => setDeleteUid(null) })
          }
        }}
        isLoading={deleteUser.isPending}
      />
    </div>
  )
}
