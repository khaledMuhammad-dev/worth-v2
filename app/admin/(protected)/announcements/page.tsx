'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { DataTable } from '@/components/admin/table/DataTable'
import { DataTableColumnHeader } from '@/components/admin/table/DataTableColumnHeader'
import { DataTableRowActions } from '@/components/admin/table/DataTableRowActions'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, Pencil, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { useAnnouncementsQuery } from '@/hooks/queries/useAnnouncementsQuery'
import { useSaveAnnouncement } from '@/hooks/mutations/useSaveAnnouncement'
import { authFetch } from '@/lib/auth/token'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { announcementSchema, type AnnouncementFormValues, type Announcement } from '@/schemas/announcement.schema'
import { FormField } from '@/components/admin/forms/FormField'
import { ColorField } from '@/components/admin/forms/ColorField'
import { DateTimeField } from '@/components/admin/forms/DateTimeField'
import { formatCairo } from '@/lib/utils/timezone'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { filterRowActions } from '@/components/admin/table/DataTableRowActions'
import { filterBulkActions } from '@/components/admin/table/DataTableBulkActions'

function AnnouncementFormDialog({
  open, onClose, announcement,
}: {
  open: boolean
  onClose: () => void
  announcement?: Announcement
}) {
  const { t } = useTranslation('admin')
  const saveMutation = useSaveAnnouncement(announcement?.id)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, watch, setValue, formState: { errors } } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema) as any,
    defaultValues: announcement ?? {
      bgColor: '#F97316', textColor: '#FFFFFF', isActive: true, priority: 0,
      messageEN: '', messageAR: '', emoji: '', linkUrl: '', linkLabelEN: '', linkLabelAR: '',
    },
  })

  const msgEN = watch('messageEN')
  const bgColor = watch('bgColor')
  const textColor = watch('textColor')

  function onSubmit(data: AnnouncementFormValues) {
    saveMutation.mutate(data, { onSuccess: onClose })
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{announcement ? 'Edit Announcement' : t('announcements.new')}</DialogTitle>
          <DialogDescription>Configure the announcement bar message and settings</DialogDescription>
        </DialogHeader>

        {/* Live Preview */}
        {msgEN && (
          <div
            className="rounded-lg px-4 py-2 text-sm text-center font-medium"
            style={{ backgroundColor: bgColor, color: textColor }}
          >
            {watch('emoji') && <span className="me-2">{watch('emoji')}</span>}
            {msgEN}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label={t('announcements.messageEN')} required error={errors.messageEN?.message}>
            <Input {...register('messageEN')} dir="ltr" maxLength={200} />
          </FormField>

          <FormField label={t('announcements.messageAR')} required error={errors.messageAR?.message}>
            <Input {...register('messageAR')} dir="rtl" className="font-arabic" maxLength={200} />
          </FormField>

          <FormField label={t('announcements.emoji')}>
            <Input {...register('emoji')} maxLength={4} className="w-20" />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label={t('announcements.bgColor')}>
              <Controller
                name="bgColor"
                control={control}
                render={({ field }) => <ColorField value={field.value} onChange={field.onChange} />}
              />
            </FormField>
            <FormField label={t('announcements.textColor')}>
              <Controller
                name="textColor"
                control={control}
                render={({ field }) => <ColorField value={field.value} onChange={field.onChange} />}
              />
            </FormField>
          </div>

          <FormField label={t('announcements.linkUrl')}>
            <Input {...register('linkUrl')} placeholder="https://..." />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label={t('announcements.linkLabelEN')}>
              <Input {...register('linkLabelEN')} />
            </FormField>
            <FormField label={t('announcements.linkLabelAR')}>
              <Input {...register('linkLabelAR')} dir="rtl" className="font-arabic" />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label={t('announcements.startDate')}>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => <DateTimeField value={field.value ?? ''} onChange={field.onChange} />}
              />
            </FormField>
            <FormField label={t('announcements.expiryDate')}>
              <Controller
                name="expiryDate"
                control={control}
                render={({ field }) => <DateTimeField value={field.value ?? ''} onChange={field.onChange} />}
              />
            </FormField>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{t('announcements.isActive')}</label>
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function AnnouncementsPage() {
  const { t } = useTranslation('admin')
  const canCreate = useCan(PERMISSIONS.ANNOUNCEMENTS_CREATE)
  const canUpdate = useCan(PERMISSIONS.ANNOUNCEMENTS_UPDATE)
  const canDelete = useCan(PERMISSIONS.ANNOUNCEMENTS_DELETE)
  const { data, isLoading } = useAnnouncementsQuery()
  const [formOpen, setFormOpen] = useState(false)
  const [editAnnouncement, setEditAnnouncement] = useState<Announcement | undefined>()
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const qc = useQueryClient()

  async function handleDelete() {
    if (!deleteId) return
    const res = await authFetch(`/api/admin/announcements/${deleteId}`, { method: 'DELETE' })
    if (res.ok) {
      qc.invalidateQueries({ queryKey: queryKeys.announcements.all })
      toast.success(t('announcements.deleted'))
    }
    setDeleteId(null)
  }

  const announcements = data?.announcements ?? []

  const columns: ColumnDef<Announcement>[] = [
    {
      accessorKey: 'priority',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('announcements.priority')} />,
      cell: ({ row }) => <span className="text-sm dark:text-sop-foreground">{row.original.priority}</span>,
    },
    {
      accessorKey: 'emoji',
      header: 'Emoji',
      cell: ({ row }) => <span className="text-xl">{row.original.emoji}</span>,
    },
    {
      accessorKey: 'messageEN',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('announcements.messageEN')} />,
      cell: ({ row }) => (
        <p className="text-sm max-w-xs truncate dark:text-sop-foreground">{row.original.messageEN}</p>
      ),
    },
    {
      accessorKey: 'isActive',
      header: t('announcements.isActive'),
      cell: ({ row }) => <StatusBadge status={row.original.isActive ? 'active' : 'inactive'} />,
    },
    {
      id: 'dateRange',
      header: t('announcements.dateRange'),
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground dark:text-sop-muted">
          {row.original.startDate ? formatCairo(row.original.startDate, 'MMM d') : ''}
          {row.original.expiryDate ? ` → ${formatCairo(row.original.expiryDate, 'MMM d')}` : ''}
          {!row.original.startDate && !row.original.expiryDate ? '—' : ''}
        </span>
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
              onClick: () => { setEditAnnouncement(row.original); setFormOpen(true) },
            },
            canDelete && {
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
  ]

  return (
    <div>
      <PageHeader title={t('announcements.title')}>
        <Can permission={PERMISSIONS.ANNOUNCEMENTS_CREATE}>
          <Button onClick={() => { setEditAnnouncement(undefined); setFormOpen(true) }}>
            <Plus className="h-4 w-4 me-2" />
            {t('announcements.new')}
          </Button>
        </Can>
      </PageHeader>

      <DataTable
        tableId="announcements"
        columns={columns}
        data={announcements}
        isLoading={isLoading}
        searchPlaceholder={`${t('common.search')} announcements...`}
        bulkActions={filterBulkActions([
          canUpdate && { label: t('announcements.bulkActivate'),   onClick: () => {} },
          canUpdate && { label: t('announcements.bulkDeactivate'), onClick: () => {} },
          canDelete && { label: t('announcements.bulkDelete'),     isDestructive: true, onClick: () => {} },
        ])}
      />

      <AnnouncementFormDialog
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditAnnouncement(undefined) }}
        announcement={editAnnouncement}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
