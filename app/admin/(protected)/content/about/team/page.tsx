'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel,
  flexRender, type ColumnDef, type SortingState, type RowSelectionState, type Row,
} from '@tanstack/react-table'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Pencil, GripVertical, Loader2, ToggleLeft, ToggleRight } from 'lucide-react'

import { PageHeader } from '@/components/admin/shared/PageHeader'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { FormField } from '@/components/admin/forms/FormField'
import { LocaleField } from '@/components/admin/forms/LocaleField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { DataTableColumnHeader } from '@/components/admin/table/DataTableColumnHeader'
import { DataTableRowActions } from '@/components/admin/table/DataTableRowActions'
import { DataTableToolbar } from '@/components/admin/table/DataTableToolbar'
import { DataTableBulkActions } from '@/components/admin/table/DataTableBulkActions'
import { DataTableSkeleton } from '@/components/admin/table/DataTableSkeleton'
import { DataTableEmptyState } from '@/components/admin/table/DataTableEmptyState'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import { toast } from 'sonner'
import { useTeamQuery} from '@/hooks/queries/useTeamQuery'
import { teamMemberSchema, type TeamMember, type TeamMemberInput } from '@/schemas/team.schema'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { filterRowActions } from '@/components/admin/table/DataTableRowActions'
import { filterBulkActions } from '@/components/admin/table/DataTableBulkActions'

const DEFAULT_VALUES: TeamMemberInput = {
  nameEN: '', nameAR: '', roleEN: '', roleAR: '', bioEN: '', bioAR: '',
  photoUrl: '', socialLinks: { linkedin: '', twitter: '', instagram: '', behance: '' },
  isActive: true, order: 0,
}

function SortableTableRow({ id, row }: { id: string; row: Row<TeamMember> }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })

  return (
    <tr
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className="transition-colors hover:bg-muted/50 dark:hover:bg-sop-hover"
    >
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={cn(
            'px-3 py-3 dark:text-sop-foreground',
            cell.column.id === 'drag' && 'w-9',
          )}
        >
          {cell.column.id === 'drag' ? (
            <button
              type="button"
              className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground dark:text-sop-muted hover:text-foreground dark:hover:text-sop-foreground touch-none"
              aria-label="Drag to reorder"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-4 w-4" />
            </button>
          ) : (
            flexRender(cell.column.columnDef.cell, cell.getContext())
          )}
        </td>
      ))}
    </tr>
  )
}

function TeamFormSheet({
  open, onClose, member,
}: {
  open: boolean
  onClose: () => void
  member?: TeamMember
}) {
  const { t } = useTranslation('admin')
  const qc = useQueryClient()
  const [saving, setSaving] = useState(false)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<TeamMemberInput>({
    resolver: zodResolver(teamMemberSchema) as any,
    defaultValues: member ?? DEFAULT_VALUES,
  })

  useEffect(() => {
    reset(member ?? DEFAULT_VALUES)
  }, [member, reset, open])

  const nameEN = watch('nameEN')
  const nameAR = watch('nameAR')

  async function onSubmit(data: TeamMemberInput) {
    setSaving(true)
    try {
      const url = member ? `/api/admin/team/${member.id}` : '/api/admin/team'
      const res = await authFetch(url, {
        method: member ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Save failed')
      qc.invalidateQueries({ queryKey: queryKeys.team.all })
      toast.success(member ? t('team.updated') : t('team.created'))
      onClose()
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full max-w-lg overflow-y-auto dark:bg-sop-surface dark:border-sop-border">
        <SheetHeader>
          <div className="flex items-center justify-between pe-8">
            <SheetTitle>{member ? t('team.editMember') : t('team.newMember')}</SheetTitle>
            <TranslationBadge enValue={nameEN} arValue={nameAR} />
          </div>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <FormField label={t('team.photo')} error={errors.photoUrl?.message}>
            <Controller
              name="photoUrl"
              control={control}
              render={({ field }) => (
                <ImageField value={field.value} onChange={field.onChange} />
              )}
            />
          </FormField>

          <Controller
            name="nameEN"
            control={control}
            render={({ field: enField }) => (
              <Controller
                name="nameAR"
                control={control}
                render={({ field: arField }) => (
                  <LocaleField
                    labelEN={t('team.nameEN')}
                    labelAR={t('team.nameAR')}
                    valueEN={enField.value}
                    valueAR={arField.value}
                    onChangeEN={enField.onChange}
                    onChangeAR={arField.onChange}
                    errorEN={errors.nameEN?.message}
                    errorAR={errors.nameAR?.message}
                    maxLength={80}
                    required
                  />
                )}
              />
            )}
          />

          <Controller
            name="roleEN"
            control={control}
            render={({ field: enField }) => (
              <Controller
                name="roleAR"
                control={control}
                render={({ field: arField }) => (
                  <LocaleField
                    labelEN={t('team.roleEN')}
                    labelAR={t('team.roleAR')}
                    valueEN={enField.value}
                    valueAR={arField.value}
                    onChangeEN={enField.onChange}
                    onChangeAR={arField.onChange}
                    errorEN={errors.roleEN?.message}
                    errorAR={errors.roleAR?.message}
                    maxLength={100}
                    required
                  />
                )}
              />
            )}
          />

          <Controller
            name="bioEN"
            control={control}
            render={({ field: enField }) => (
              <Controller
                name="bioAR"
                control={control}
                render={({ field: arField }) => (
                  <LocaleField
                    labelEN={t('team.bioEN')}
                    labelAR={t('team.bioAR')}
                    valueEN={enField.value}
                    valueAR={arField.value}
                    onChangeEN={enField.onChange}
                    onChangeAR={arField.onChange}
                    errorEN={errors.bioEN?.message}
                    errorAR={errors.bioAR?.message}
                    multiline
                    rows={4}
                    maxLength={500}
                    required
                  />
                )}
              />
            )}
          />

          <div className="space-y-3">
            <p className="text-sm font-medium dark:text-sop-foreground">{t('team.socialLinks')}</p>
            {(['linkedin', 'twitter', 'instagram', 'behance'] as const).map((key) => (
              <FormField key={key} label={t(`team.${key}`)}>
                <Input
                  {...register(`socialLinks.${key}`)}
                  placeholder="https://..."
                  dir="ltr"
                />
              </FormField>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium dark:text-sop-foreground">{t('team.isActive')}</label>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}

export default function TeamPage() {
  const { t } = useTranslation('admin')
  const canEdit = useCan(PERMISSIONS.CONTENT_ABOUT_EDIT)
  const { data, isLoading } = useTeamQuery()
  const qc = useQueryClient()

  const [members, setMembers] = useState<TeamMember[]>([])
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [formOpen, setFormOpen] = useState(false)
  const [editMember, setEditMember] = useState<TeamMember | undefined>()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [reordering, setReordering] = useState(false)

  useEffect(() => {
    if (data) setMembers(data)
  }, [data])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const columns: ColumnDef<TeamMember, unknown>[] = useMemo(() => [
    {
      id: 'drag',
      enableSorting: false,
      enableHiding: false,
      header: '',
      cell: () => null,
      size: 36,
    },
    {
      id: 'photo',
      header: t('team.photo'),
      cell: ({ row }) => (
        <AvatarWithFallback src={row.original.photoUrl} name={row.original.nameEN} size="sm" />
      ),
      size: 48,
    },
    {
      accessorKey: 'nameEN',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('team.nameEN')} />,
      cell: ({ row }) => (
        <p className="text-sm font-medium max-w-[160px] truncate dark:text-sop-foreground">
          {row.original.nameEN}
        </p>
      ),
    },
    {
      accessorKey: 'nameAR',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('team.nameAR')} />,
      cell: ({ row }) => (
        <p className="text-sm max-w-[140px] truncate font-arabic dark:text-sop-foreground" dir="rtl">
          {row.original.nameAR}
        </p>
      ),
    },
    {
      accessorKey: 'roleEN',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('team.roleEN')} />,
      cell: ({ row }) => (
        <p className="text-sm max-w-[140px] truncate dark:text-sop-foreground">{row.original.roleEN}</p>
      ),
    },
    {
      accessorKey: 'isActive',
      header: t('team.isActive'),
      cell: ({ row }) => (
        <StatusBadge status={row.original.isActive ? 'active' : 'inactive'} />
      ),
    },
    {
      accessorKey: 'order',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('team.order')} />,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground dark:text-sop-muted">{row.original.order}</span>
      ),
    },
    {
      id: 'actions',
      enableHiding: false,
      cell: ({ row }) => (
        <DataTableRowActions
          actions={filterRowActions([
            canEdit && {
              label: t('common.edit'),
              icon: Pencil,
              onClick: () => { setEditMember(row.original); setFormOpen(true) },
            },
            canEdit && {
              label: t('common.delete'),
              icon: Trash2,
              variant: 'destructive' as const,
              onClick: () => setDeleteId(row.original.id),
              separator: true,
            },
          ])}
        />
      ),
    },
  ], [t, canEdit])

  const allColumns = useMemo((): ColumnDef<TeamMember, unknown>[] => [
    {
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
    },
    ...columns,
  ], [columns])

  const table = useReactTable({
    data: members,
    columns: allColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getRowId: (row) => row.id,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
  })

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original)

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = members.findIndex((m) => m.id === active.id)
    const newIndex = members.findIndex((m) => m.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(members, oldIndex, newIndex).map((m, i) => ({ ...m, order: i }))
    setMembers(reordered)
    setReordering(true)

    try {
      const res = await authFetch('/api/admin/team/reorder', {
        method: 'PUT',
        body: JSON.stringify({ items: reordered.map((m, i) => ({ id: m.id, order: i })) }),
      })
      if (!res.ok) throw new Error('Reorder failed')
      qc.invalidateQueries({ queryKey: queryKeys.team.all })
    } catch {
      if (data) setMembers(data)
      toast.error(t('team.reorderFailed'))
    } finally {
      setReordering(false)
    }
  }, [members, data, qc, t])

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await authFetch(`/api/admin/team/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      qc.invalidateQueries({ queryKey: queryKeys.team.all })
      toast.success(t('team.deleted'))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  async function bulkUpdateActive(isActive: boolean) {
    const rows = selectedRows
    if (!rows.length) return
    try {
      await Promise.all(
        rows.map((m) =>
          authFetch(`/api/admin/team/${m.id}`, {
            method: 'PUT',
            body: JSON.stringify({ ...m, isActive }),
          })
        )
      )
      qc.invalidateQueries({ queryKey: queryKeys.team.all })
      toast.success(isActive ? t('team.bulkActivated') : t('team.bulkDeactivated'))
      setRowSelection({})
    } catch {
      toast.error(t('common.error'))
    }
  }

  async function handleBulkDelete() {
    const rows = selectedRows
    if (!rows.length) return
    setDeleting(true)
    try {
      await Promise.all(
        rows.map((m) => authFetch(`/api/admin/team/${m.id}`, { method: 'DELETE' }))
      )
      qc.invalidateQueries({ queryKey: queryKeys.team.all })
      toast.success(t('team.bulkDeleted'))
      setRowSelection({})
    } catch {
      toast.error(t('common.error'))
    } finally {
      setDeleting(false)
      setBulkDeleteOpen(false)
    }
  }

  function clearSelection() {
    setRowSelection({})
  }

  if (isLoading) return <DataTableSkeleton rows={5} cols={8} />

  const isFiltered = globalFilter.length > 0
  const rows = table.getRowModel().rows

  return (
    <div>
      <PageHeader title={t('team.title')}>
        <Can permission={PERMISSIONS.CONTENT_ABOUT_EDIT}>
          <Button onClick={() => { setEditMember(undefined); setFormOpen(true) }}>
            <Plus className="h-4 w-4 me-2" />
            {t('team.newMember')}
          </Button>
        </Can>
      </PageHeader>

      <DataTableToolbar
        table={table}
        tableId="team"
        searchValue={globalFilter}
        onSearch={setGlobalFilter}
        placeholder={`${t('common.search')} ${t('team.title').toLowerCase()}...`}
      />

      <DataTableBulkActions
        selectedCount={selectedRows.length}
        onClear={clearSelection}
        actions={filterBulkActions([
          canEdit && {
            label: t('team.bulkActivate'),
            icon: ToggleRight,
            onClick: () => { bulkUpdateActive(true); clearSelection() },
          },
          canEdit && {
            label: t('team.bulkDeactivate'),
            icon: ToggleLeft,
            onClick: () => { bulkUpdateActive(false); clearSelection() },
          },
          canEdit && {
            label: t('team.bulkDelete'),
            icon: Trash2,
            isDestructive: true,
            onClick: () => setBulkDeleteOpen(true),
          },
        ])}
      />

      <div className={cn(
        'rounded-xl border dark:border-sop-border overflow-hidden bg-white dark:bg-sop-surface',
        reordering && 'opacity-70 pointer-events-none',
      )}>
        <div className="overflow-x-auto">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <table className="w-full text-sm">
              <thead className="bg-muted/50 dark:bg-sop-elevated/60 border-b dark:border-sop-border">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th
                        key={header.id}
                        className="px-3 py-2 text-start text-xs font-semibold text-muted-foreground dark:text-sop-muted uppercase tracking-wide whitespace-nowrap"
                      >
                        {!header.isPlaceholder && flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <SortableContext items={members.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                <tbody className="divide-y dark:divide-sop-border/50">
                  {rows.length === 0 ? (
                    <DataTableEmptyState
                      isFiltered={isFiltered}
                      onReset={() => setGlobalFilter('')}
                    />
                  ) : (
                    rows.map((row) => (
                      <SortableTableRow key={row.id} id={row.original.id} row={row} />
                    ))
                  )}
                </tbody>
              </SortableContext>
            </table>
          </DndContext>
        </div>
      </div>

      <TeamFormSheet
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditMember(undefined) }}
        member={editMember}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={(o) => !o && setBulkDeleteOpen(false)}
        title={t('team.bulkDeleteConfirm')}
        description={t('team.bulkDeleteDesc', { count: selectedRows.length })}
        onConfirm={handleBulkDelete}
        isLoading={deleting}
      />
    </div>
  )
}
