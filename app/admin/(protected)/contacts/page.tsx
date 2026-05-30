'use client'
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { DataTable } from '@/components/admin/table/DataTable'
import { DataTableColumnHeader } from '@/components/admin/table/DataTableColumnHeader'
import { DataTableRowActions } from '@/components/admin/table/DataTableRowActions'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { FormField } from '@/components/admin/forms/FormField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Eye, Loader2 } from 'lucide-react'
import { useContactsQuery } from '@/hooks/queries/useContactsQuery'
import { useUpdateContact } from '@/hooks/mutations/useUpdateContact'
import { useTableParams } from '@/hooks/useTableParams'
import { contactUpdateSchema } from '@/schemas/contact-submission.schema'
import type { ContactSubmission, ContactStatus } from '@/schemas/contact-submission.schema'
import { formatCairo } from '@/lib/utils/timezone'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import type { z } from 'zod'

type ContactUpdateForm = z.infer<typeof contactUpdateSchema>

const STATUS_OPTIONS: ContactStatus[] = [
  'new',
  'contacted',
  'converted',
  'rejected',
  'no_answer',
  'rescheduled',
]

function ContactDetailSheet({
  contact,
  open,
  onClose,
  canEdit,
}: {
  contact: ContactSubmission | null
  open: boolean
  onClose: () => void
  canEdit: boolean
}) {
  const { t } = useTranslation('admin')
  const updateMutation = useUpdateContact(contact?.id ?? '')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<ContactUpdateForm>({
    resolver: zodResolver(contactUpdateSchema) as any,
    defaultValues: {
      status: 'new',
      adminNotes: '',
      rescheduledDate: '',
      rescheduledTime: '',
    },
  })

  const status = watch('status')

  useEffect(() => {
    if (contact) {
      reset({
        status: contact.status,
        adminNotes: contact.adminNotes ?? '',
        rescheduledDate: contact.rescheduledDate ?? '',
        rescheduledTime: contact.rescheduledTime ?? '',
      })
    }
  }, [contact, reset])

  function onSubmit(data: ContactUpdateForm) {
    if (!contact) return
    updateMutation.mutate(data, { onSuccess: onClose })
  }

  if (!contact) return null

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{contact.name}</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-4 text-sm">
          <div>
            <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.email')}</p>
            <p className="dark:text-sop-foreground">{contact.email}</p>
          </div>
          {contact.phone && (
            <div>
              <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.phone')}</p>
              <p className="dark:text-sop-foreground">{contact.phone}</p>
            </div>
          )}
          <div>
            <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.mode')}</p>
            <p className="capitalize dark:text-sop-foreground">{contact.mode}</p>
          </div>
          {contact.packageId && (
            <div>
              <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.package')}</p>
              <p className="dark:text-sop-foreground">{contact.packageId}</p>
            </div>
          )}
          {contact.messageBody && (
            <div>
              <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.message')}</p>
              <p className="whitespace-pre-line dark:text-sop-foreground">{contact.messageBody}</p>
            </div>
          )}
          {contact.mode === 'call' && (
            <div>
              <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.preferredSlot')}</p>
              <p className="dark:text-sop-foreground">
                {contact.preferredDate} {contact.preferredTime}
                {contact.timezone ? ` (${contact.timezone})` : ''}
              </p>
            </div>
          )}
          <div>
            <p className="text-muted-foreground dark:text-sop-muted">{t('contacts.submittedAt')}</p>
            <p className="dark:text-sop-foreground">
              {formatCairo(contact.submittedAt, 'MMM d, yyyy HH:mm')}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <fieldset disabled={!canEdit} className="space-y-4 disabled:opacity-60">
          <FormField label={t('contacts.status')} required error={errors.status?.message}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(`contacts.statuses.${option}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>

          {status === 'rescheduled' && (
            <>
              <FormField label={t('contacts.rescheduledDate')} required error={errors.rescheduledDate?.message}>
                <Input type="date" {...register('rescheduledDate')} />
              </FormField>
              <FormField label={t('contacts.rescheduledTime')}>
                <Input type="time" {...register('rescheduledTime')} />
              </FormField>
            </>
          )}

          <FormField label={t('contacts.adminNotes')} error={errors.adminNotes?.message}>
            <Textarea {...register('adminNotes')} rows={4} maxLength={1000} />
          </FormField>

          {canEdit && (
            <Button type="submit" className="w-full" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t('common.save')
              )}
            </Button>
          )}
          </fieldset>
        </form>
      </SheetContent>
    </Sheet>
  )
}

const DEFAULTS = { search: '', sort: '' }

export default function ContactsAdminPage() {
  const { t } = useTranslation('admin')
  const canEdit = useCan(PERMISSIONS.CONTENT_CONTACT_EDIT)
  const { params, setParams, parseSortParam, serializeSortState } = useTableParams(DEFAULTS)
  const [selected, setSelected] = useState<ContactSubmission | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const { data: contacts = [], isLoading } = useContactsQuery()

  function openContact(contact: ContactSubmission) {
    setSelected(contact)
    setSheetOpen(true)
  }

  const columns: ColumnDef<ContactSubmission>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('contacts.name')} />,
      cell: ({ row }) => (
        <p className="font-medium text-sm dark:text-sop-foreground">{row.original.name}</p>
      ),
    },
    {
      accessorKey: 'email',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('contacts.email')} />,
      cell: ({ row }) => (
        <p className="text-sm truncate max-w-[180px] dark:text-sop-foreground">{row.original.email}</p>
      ),
    },
    {
      accessorKey: 'mode',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('contacts.mode')} />,
      cell: ({ row }) => (
        <span className="text-sm capitalize dark:text-sop-foreground">{row.original.mode}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('contacts.status')} />,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'submittedAt',
      header: ({ column }) => <DataTableColumnHeader column={column} title={t('contacts.submittedAt')} />,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground dark:text-sop-muted">
          {formatCairo(row.original.submittedAt, 'MMM d, yyyy')}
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
              onClick: () => openContact(row.original),
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div>
      <PageHeader title={t('contacts.title')} />

      <DataTable
        tableId="contacts"
        columns={columns}
        data={contacts}
        isLoading={isLoading}
        totalCount={contacts.length}
        onRowClick={openContact}
        onSearchChange={(q) => setParams({ search: q })}
        externalSearch={params.search}
        sorting={parseSortParam(params.sort)}
        onSortingChange={(s) => setParams({ sort: serializeSortState(s) })}
        searchPlaceholder={`${t('common.search')} submissions...`}
      />

      <ContactDetailSheet
        contact={selected}
        open={sheetOpen}
        canEdit={canEdit}
        onClose={() => {
          setSheetOpen(false)
          setSelected(null)
        }}
      />
    </div>
  )
}
