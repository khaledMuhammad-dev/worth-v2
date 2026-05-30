'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMediaQuery, type MediaItem } from '@/hooks/queries/useMediaQuery'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/components/admin/forms/FormField'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { EmptyState } from '@/components/admin/shared/EmptyState'
import { Plus, Copy, Trash2, Check, Search } from 'lucide-react'
import { authFetch } from '@/lib/auth/token'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { cn } from '@/lib/utils'

export default function MediaPage() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useMediaQuery()
  const [search, setSearch]   = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [newUrl, setNewUrl]   = useState('')
  const [newLabel, setNewLabel] = useState('')
  const [newType, setNewType] = useState<'image' | 'video'>('image')

  const qc = useQueryClient()

  const media = (data?.media ?? []).filter((m: MediaItem) =>
    !search || m.label.toLowerCase().includes(search.toLowerCase()) || m.url.toLowerCase().includes(search.toLowerCase())
  )

  async function handleAdd() {
    if (!newUrl || !newLabel) return
    const res = await authFetch('/api/admin/media', {
      method: 'POST',
      body: JSON.stringify({ url: newUrl, label: newLabel, type: newType }),
    })
    if (res.ok) {
      qc.invalidateQueries({ queryKey: queryKeys.media.all })
      toast.success('Media added')
      setAddOpen(false)
      setNewUrl('')
      setNewLabel('')
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    const res = await authFetch(`/api/admin/media/${deleteId}`, { method: 'DELETE' })
    if (res.ok) {
      qc.invalidateQueries({ queryKey: queryKeys.media.all })
      toast.success('Media deleted')
    } else {
      toast.error(t('media.cannotDelete'))
    }
    setDeleteId(null)
  }

  function copyUrl(item: MediaItem) {
    navigator.clipboard.writeText(item.url)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success(t('media.copied'), { duration: 2000 })
  }

  return (
    <div>
      <PageHeader title={t('media.title')}>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 me-2" />
          {t('media.addUrl')}
        </Button>
      </PageHeader>

      {/* Search */}
      <div className="relative max-w-sm mb-4">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-sop-muted" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`${t('common.search')}...`}
          className="ps-9"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-muted dark:bg-sop-elevated animate-pulse aspect-video" />
          ))}
        </div>
      ) : media.length === 0 ? (
        <EmptyState
          title={t('media.noMedia')}
          description={t('media.addFirst')}
          icon={search ? 'search' : 'file'}
          action={{ label: t('media.addUrl'), onClick: () => setAddOpen(true) }}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {media.map((item: MediaItem) => (
            <Card
              key={item.id}
              className="group relative overflow-hidden dark:bg-sop-surface dark:border-sop-border"
            >
              {item.type === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.label}
                  className="w-full aspect-video object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="w-full aspect-video bg-muted dark:bg-sop-elevated flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Video</span>
                </div>
              )}

              <div className="p-2">
                <p className="text-xs font-medium truncate dark:text-sop-foreground">{item.label}</p>
                {item.usedIn?.length > 0 && (
                  <p className="text-[10px] text-muted-foreground dark:text-sop-muted">
                    {t('media.referencedBy', { count: item.usedIn.length })}
                  </p>
                )}
              </div>

              <div className="absolute top-1 end-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-white/90 dark:bg-sop-overlay/90"
                  onClick={() => copyUrl(item)}
                >
                  {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-white/90 dark:bg-sop-overlay/90"
                  onClick={() => setDeleteId(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('media.addUrl')}</DialogTitle>
            <DialogDescription>Add a URL to the media library for reuse across the admin panel</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <FormField label={t('media.url')} required>
              <Input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://..." />
            </FormField>
            <FormField label={t('media.label')} required>
              <Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="My image" />
            </FormField>
            <FormField label={t('media.type')}>
              <Select value={newType} onValueChange={(v) => setNewType(v as 'image' | 'video')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image">{t('media.image')}</SelectItem>
                  <SelectItem value="video">{t('media.video')}</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setAddOpen(false)}>{t('common.cancel')}</Button>
              <Button onClick={handleAdd} disabled={!newUrl || !newLabel}>{t('common.save')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
