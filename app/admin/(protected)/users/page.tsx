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
import { useTableParams } from '@/hooks/useTableParams'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { filterRowActions } from '@/components/admin/table/DataTableRowActions'
import { filterBulkActions } from '@/components/admin/table/DataTableBulkActions'
import { formatRelative } from '@/lib/utils/timezone'
import type { AdminUser } from '@/lib/rbac/types'

const DEFAULTS = { page: 1, pageSize: 25, search: '', sort: '' }

export default function UsersPage() {
  const { t } = useTranslation('admin')
  const router = useRouter()

  const { params, setParams, parseSortParam, serializeSortState } = useTableParams(DEFAULTS)
  const [deleteUid, setDeleteUid] = useState<string | null>(null)

  const { data, isLoading } = useUsersQuery({
    page:     params.page,
    pageSize: params.pageSize,
    search:   params.search || undefined,
    sort:     params.sort   || undefined,
  })
  const deleteUser = useDeleteUser()
  const updateUser = useUpdateUser()
  const bulkAction = useBulkUsersAction()

  const canCreate = useCan(PERMISSIONS.USERS_CREATE)
  const canUpdate = useCan(PERMISSIONS.USERS_UPDATE)
  const canDelete = useCan(PERMISSIONS.USERS_DELETE)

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
      cell: ({ row }) => row.original.uid === 'DADQhmo3AdcANFYOL16WyHafSdZ2' ? null : (
        <DataTableRowActions
          actions={filterRowActions([
            {
              label: t('common.view'),
              icon: Eye,
              onClick: () => router.push(`/admin/users/${row.original.uid}`),
            },
            canUpdate && {
              label: t('common.edit'),
              icon: Pencil,
              onClick: () => router.push(`/admin/users/${row.original.uid}`),
            },
            canUpdate && {
              label: row.original.isActive ? t('users.deactivate') : t('users.activate'),
              icon: row.original.isActive ? UserX : UserCheck,
              onClick: () => updateUser.mutate({ uid: row.original.uid, data: { isActive: !row.original.isActive } }),
              separator: true,
            },
            canDelete && {
              label: t('users.deleteUser'),
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => setDeleteUid(row.original.uid),
              separator: true,
            },
          ])}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('users.title')}>
        <Can permission={PERMISSIONS.USERS_CREATE}>
          <Button onClick={() => router.push('/admin/users/new')}>
            <Plus className="h-4 w-4 me-2" />
            {t('users.newUser')}
          </Button>
        </Can>
      </PageHeader>

      <DataTable
        tableId="users"
        columns={columns}
        data={data?.users ?? []}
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
        onRowClick={(u) => router.push(`/admin/users/${u.uid}`)}
        searchPlaceholder={`${t('common.search')} users...`}
        bulkActions={filterBulkActions([
          canUpdate && {
            label: t('users.bulkActivate'),
            icon: UserCheck,
            onClick: () => {},
          },
          canUpdate && {
            label: t('users.bulkDeactivate'),
            icon: UserX,
            onClick: () => {},
          },
          canDelete && {
            label: t('users.bulkDelete'),
            icon: Trash2,
            isDestructive: true,
            onClick: () => {},
          },
        ])}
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
