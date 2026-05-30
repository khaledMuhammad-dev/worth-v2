'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy, arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Trash2, Pencil, GripVertical, Loader2 } from 'lucide-react'

import { PageHeader } from '@/components/admin/shared/PageHeader'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { EmptyState } from '@/components/admin/shared/EmptyState'
import { DebouncedSearchField } from '@/components/admin/shared/DebouncedSearchField'
import { FormField } from '@/components/admin/forms/FormField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Card } from '@/components/ui/card'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import { toast } from 'sonner'
import { useBrandsQuery } from '@/hooks/queries/useBrandsQuery'
import { brandSchema, type Brand, type BrandInput } from '@/schemas/brand.schema'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'

const DEFAULT_VALUES: BrandInput = {
  name: '', logoUrl: '', websiteUrl: '', order: 0, isActive: true,
}

function SortableBrandCard({
  brand,
  onEdit,
  onDelete,
  canEdit,
}: {
  brand: Brand
  onEdit: (brand: Brand) => void
  onDelete: (id: string) => void
  canEdit: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: brand.id })

  return (
    <Card
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className="group relative overflow-hidden dark:bg-sop-surface dark:border-sop-border"
    >
      <div className="absolute top-2 start-2 z-10">
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing rounded-md bg-white/90 dark:bg-sop-overlay/90 p-1 text-muted-foreground dark:text-sop-muted hover:text-foreground dark:hover:text-sop-foreground touch-none opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-center h-28 bg-muted/30 dark:bg-sop-elevated p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.logoUrl}
          alt={brand.name}
          className="max-h-full max-w-full object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none'
          }}
        />
      </div>

      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium truncate dark:text-sop-foreground">{brand.name}</p>
          <StatusBadge status={brand.isActive ? 'active' : 'inactive'} />
        </div>
        {brand.websiteUrl && (
          <p className="text-[10px] text-muted-foreground dark:text-sop-muted truncate" dir="ltr">
            {brand.websiteUrl}
          </p>
        )}
      </div>

      {canEdit && (
      <div className="absolute top-2 end-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="secondary"
          size="icon"
          className="h-7 w-7 bg-white/90 dark:bg-sop-overlay/90"
          onClick={() => onEdit(brand)}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="h-7 w-7 bg-white/90 dark:bg-sop-overlay/90"
          onClick={() => onDelete(brand.id)}
        >
          <Trash2 className="h-3.5 w-3.5 text-red-500" />
        </Button>
      </div>
      )}
    </Card>
  )
}

function BrandFormSheet({
  open, onClose, brand,
}: {
  open: boolean
  onClose: () => void
  brand?: Brand
}) {
  const { t } = useTranslation('admin')
  const qc = useQueryClient()
  const [saving, setSaving] = useState(false)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<BrandInput>({
    resolver: zodResolver(brandSchema) as any,
    defaultValues: brand ?? DEFAULT_VALUES,
  })

  useEffect(() => {
    reset(brand ?? DEFAULT_VALUES)
  }, [brand, reset, open])

  async function onSubmit(data: BrandInput) {
    setSaving(true)
    try {
      const url = brand ? `/api/admin/brands/${brand.id}` : '/api/admin/brands'
      const res = await authFetch(url, {
        method: brand ? 'PUT' : 'POST',
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Save failed')
      qc.invalidateQueries({ queryKey: queryKeys.brands.all })
      toast.success(brand ? t('brands.updated') : t('brands.created'))
      onClose()
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full max-w-md overflow-y-auto dark:bg-sop-surface dark:border-sop-border">
        <SheetHeader>
          <SheetTitle>{brand ? t('brands.editBrand') : t('brands.newBrand')}</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <FormField label={t('brands.name')} required error={errors.name?.message}>
            <Input {...register('name')} maxLength={80} />
          </FormField>

          <FormField label={t('brands.logoUrl')} required error={errors.logoUrl?.message}>
            <Controller
              name="logoUrl"
              control={control}
              render={({ field }) => (
                <ImageField value={field.value} onChange={field.onChange} />
              )}
            />
          </FormField>

          <FormField label={t('brands.websiteUrl')} error={errors.websiteUrl?.message}>
            <Input {...register('websiteUrl')} placeholder="https://..." dir="ltr" />
          </FormField>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium dark:text-sop-foreground">{t('brands.isActive')}</label>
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

export default function BrandsPage() {
  const { t } = useTranslation('admin')
  const canEdit = useCan(PERMISSIONS.CONTENT_ABOUT_EDIT)
  const { data, isLoading } = useBrandsQuery()
  const qc = useQueryClient()

  const [brands, setBrands] = useState<Brand[]>([])
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editBrand, setEditBrand] = useState<Brand | undefined>()
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [reordering, setReordering] = useState(false)

  useEffect(() => {
    if (data) setBrands(data)
  }, [data])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const filtered = brands.filter((b) =>
    !search || b.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = brands.findIndex((b) => b.id === active.id)
    const newIndex = brands.findIndex((b) => b.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(brands, oldIndex, newIndex).map((b, i) => ({ ...b, order: i }))
    setBrands(reordered)
    setReordering(true)

    try {
      const res = await authFetch('/api/admin/brands/reorder', {
        method: 'PUT',
        body: JSON.stringify({ items: reordered.map((b, i) => ({ id: b.id, order: i })) }),
      })
      if (!res.ok) throw new Error('Reorder failed')
      qc.invalidateQueries({ queryKey: queryKeys.brands.all })
    } catch {
      if (data) setBrands(data)
      toast.error(t('brands.reorderFailed'))
    } finally {
      setReordering(false)
    }
  }, [brands, data, qc, t])

  async function handleDelete() {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await authFetch(`/api/admin/brands/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      qc.invalidateQueries({ queryKey: queryKeys.brands.all })
      toast.success(t('brands.deleted'))
    } catch {
      toast.error(t('common.error'))
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  return (
    <div>
      <PageHeader title={t('brands.title')}>
        <Can permission={PERMISSIONS.CONTENT_ABOUT_EDIT}>
          <Button onClick={() => { setEditBrand(undefined); setFormOpen(true) }}>
            <Plus className="h-4 w-4 me-2" />
            {t('brands.newBrand')}
          </Button>
        </Can>
      </PageHeader>

      <DebouncedSearchField
        onSearch={setSearch}
        placeholder={`${t('common.search')}...`}
        className="max-w-sm mb-4"
      />

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-muted dark:bg-sop-elevated animate-pulse h-40" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={search ? t('common.noResults') : t('brands.noBrands')}
          description={search ? undefined : t('brands.addFirst')}
          icon={search ? 'search' : 'file'}
          action={!search && canEdit ? { label: t('brands.newBrand'), onClick: () => setFormOpen(true) } : undefined}
        />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((b) => b.id)} strategy={rectSortingStrategy}>
            <div className={cn(
              'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3',
              reordering && 'opacity-70 pointer-events-none',
            )}>
              {filtered.map((brand) => (
                <SortableBrandCard
                  key={brand.id}
                  brand={brand}
                  onEdit={(b) => { setEditBrand(b); setFormOpen(true) }}
                  onDelete={setDeleteId}
                  canEdit={canEdit}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <BrandFormSheet
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditBrand(undefined) }}
        brand={editBrand}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
      />
    </div>
  )
}
