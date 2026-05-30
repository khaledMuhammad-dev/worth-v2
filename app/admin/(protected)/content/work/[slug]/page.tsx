'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useWorkProjectQuery } from '@/hooks/queries/useWorkProjectsQuery'
import { useSaveWorkProject } from '@/hooks/mutations/useSaveWorkProject'
import { workProjectSchema, type WorkProjectInput, type GalleryItem } from '@/schemas/work-project.schema'
import { slugify } from '@/lib/utils/slugify'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/components/admin/forms/FormField'
import { SlugField } from '@/components/admin/forms/SlugField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { TagsField } from '@/components/admin/forms/TagsField'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { PreviewLink } from '@/components/admin/content/PreviewLink'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'
import { useUIStore } from '@/stores/ui.store'
import { ArrowLeft, ChevronDown, Loader2, Plus, Save, Trash2, GripVertical } from 'lucide-react'

function ResultsField({
  value,
  onChange,
  dir,
  className,
}: {
  value: string[]
  onChange: (items: string[]) => void
  dir?: 'ltr' | 'rtl'
  className?: string
}) {
  const [input, setInput] = useState('')

  function addItem() {
    const trimmed = input.trim()
    if (trimmed) {
      onChange([...value, trimmed])
      setInput('')
    }
  }

  return (
    <div className="space-y-2">
      <div className="space-y-2">
        {value.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              value={item}
              onChange={(e) => {
                const next = [...value]
                next[index] = e.target.value
                onChange(next)
              }}
              dir={dir}
              className={className}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addItem()
            }
          }}
          placeholder="Add result..."
          dir={dir}
          className={className}
        />
        <Button type="button" variant="secondary" onClick={addItem}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

function GalleryEditor({
  value,
  onChange,
}: {
  value: GalleryItem[]
  onChange: (items: GalleryItem[]) => void
}) {
  const { t } = useTranslation('admin')

  function addItem(type: GalleryItem['type']) {
    onChange([
      ...value,
      {
        id: crypto.randomUUID(),
        type,
        url: '',
        captionEN: '',
        captionAR: '',
        order: value.length,
      },
    ])
  }

  function updateItem(id: string, patch: Partial<GalleryItem>) {
    onChange(value.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function removeItem(id: string) {
    onChange(
      value
        .filter((item) => item.id !== id)
        .map((item, index) => ({ ...item, order: index }))
    )
  }

  const sorted = [...value].sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => addItem('image')}>
          <Plus className="h-4 w-4 me-2" />
          {t('work.addImage')}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => addItem('video')}>
          <Plus className="h-4 w-4 me-2" />
          {t('work.addVideo')}
        </Button>
      </div>

      {sorted.length === 0 && (
        <p className="text-sm text-muted-foreground dark:text-sop-muted">{t('work.noGalleryItems')}</p>
      )}

      {sorted.map((item) => (
        <Card key={item.id} className="p-4 space-y-3 dark:bg-sop-surface dark:border-sop-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium dark:text-sop-foreground">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              {item.type === 'image' ? t('media.image') : t('media.video')}
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(item.id)}>
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>

          <FormField label={t('media.url')} required>
            <Input
              value={item.url}
              onChange={(e) => updateItem(item.id, { url: e.target.value })}
              placeholder="https://..."
            />
          </FormField>

          <div className="grid gap-3 md:grid-cols-2">
            <FormField label={t('work.captionEN')}>
              <Input
                value={item.captionEN ?? ''}
                onChange={(e) => updateItem(item.id, { captionEN: e.target.value })}
                dir="ltr"
              />
            </FormField>
            <FormField label={t('work.captionAR')}>
              <Input
                value={item.captionAR ?? ''}
                onChange={(e) => updateItem(item.id, { captionAR: e.target.value })}
                dir="rtl"
                className="font-arabic"
              />
            </FormField>
          </div>
        </Card>
      ))}
    </div>
  )
}

export default function WorkProjectEditorPage() {
  const { t } = useTranslation('admin')
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const isNew = slug === 'new'

  const { data, isLoading } = useWorkProjectQuery(isNew ? '' : slug)
  const saveMutation = useSaveWorkProject(isNew ? undefined : slug)
  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors, isDirty } } = useForm<WorkProjectInput>({
    resolver: zodResolver(workProjectSchema) as any,
    defaultValues: {
      slug: '',
      titleEN: '',
      titleAR: '',
      summaryEN: '',
      summaryAR: '',
      thumbnailUrl: '',
      tags: [],
      industryEN: '',
      industryAR: '',
      year: new Date().getFullYear().toString(),
      featured: false,
      isActive: true,
      order: 0,
      challengeEN: '',
      challengeAR: '',
      solutionEN: '',
      solutionAR: '',
      resultsEN: [],
      resultsAR: [],
      gallery: [],
      metaTitleEN: '',
      metaTitleAR: '',
      metaDescEN: '',
      metaDescAR: '',
    },
  })

  useEffect(() => {
    if (data && !isNew) {
      reset(data)
    }
  }, [data, isNew, reset])

  useEffect(() => {
    setUnsaved('work-editor', isDirty)
    return () => setUnsaved('work-editor', false)
  }, [isDirty, setUnsaved])

  const titleEN = watch('titleEN')
  const titleAR = watch('titleAR')

  useEffect(() => {
    if (isNew && titleEN) {
      setValue('slug', slugify(titleEN))
    }
  }, [titleEN, isNew, setValue])

  function onSubmit(values: WorkProjectInput) {
    saveMutation.mutate(values, {
      onSuccess: (res) => {
        if (isNew && res?.slug) {
          router.replace(`/admin/content/work/${res.slug}`)
        }
      },
    })
  }

  if (isLoading && !isNew) return <PageLoadingSkeleton />

  return (
    <div>
      <PageHeader title={isNew ? t('work.newProject') : t('work.editProject')}>
        <Button variant="secondary" onClick={() => router.push('/admin/content/work')}>
          <ArrowLeft className="h-4 w-4 me-2" />
          {t('common.back')}
        </Button>
        {!isNew && <PreviewLink href={`/work/${slug}`} />}
      </PageHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-80 shrink-0 space-y-4">
            <Card className="p-4 space-y-4 dark:bg-sop-surface dark:border-sop-border">
              <TranslationBadge enValue={titleEN} arValue={titleAR} />

              <FormField label={t('work.titleEN')} required error={errors.titleEN?.message}>
                <Input {...register('titleEN')} dir="ltr" />
              </FormField>

              <FormField label={t('work.titleAR')} required error={errors.titleAR?.message}>
                <Input {...register('titleAR')} dir="rtl" className="font-arabic" />
              </FormField>

              <FormField label={t('work.slug')} required error={errors.slug?.message}>
                <Controller
                  name="slug"
                  control={control}
                  render={({ field }) => (
                    <SlugField
                      value={field.value}
                      onChange={field.onChange}
                      sourceEN={titleEN}
                      hint={t('blog.slugHint')}
                      error={errors.slug?.message}
                    />
                  )}
                />
              </FormField>

              <FormField label={t('work.summaryEN')} required error={errors.summaryEN?.message}>
                <Textarea {...register('summaryEN')} dir="ltr" rows={2} maxLength={300} />
              </FormField>

              <FormField label={t('work.summaryAR')} required error={errors.summaryAR?.message}>
                <Textarea {...register('summaryAR')} dir="rtl" rows={2} maxLength={300} className="font-arabic" />
              </FormField>

              <FormField label={t('work.thumbnail')} required error={errors.thumbnailUrl?.message}>
                <Controller
                  name="thumbnailUrl"
                  control={control}
                  render={({ field }) => (
                    <ImageField value={field.value} onChange={field.onChange} />
                  )}
                />
              </FormField>

              <FormField label={t('work.tags')} required error={errors.tags?.message}>
                <Controller
                  name="tags"
                  control={control}
                  render={({ field }) => (
                    <TagsField value={field.value} onChange={field.onChange} />
                  )}
                />
              </FormField>

              <FormField label={t('work.industryEN')} required error={errors.industryEN?.message}>
                <Input {...register('industryEN')} dir="ltr" />
              </FormField>

              <FormField label={t('work.industryAR')} required error={errors.industryAR?.message}>
                <Input {...register('industryAR')} dir="rtl" className="font-arabic" />
              </FormField>

              <FormField label={t('work.year')} required error={errors.year?.message}>
                <Input {...register('year')} maxLength={4} />
              </FormField>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{t('work.featured')}</label>
                <Controller
                  name="featured"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{t('work.active')}</label>
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-full justify-between">
                    {t('content.seoSection')}
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-2">
                  <FormField label={t('content.metaTitleEN')}>
                    <Input {...register('metaTitleEN')} maxLength={60} />
                  </FormField>
                  <FormField label={t('content.metaTitleAR')}>
                    <Input {...register('metaTitleAR')} dir="rtl" maxLength={60} className="font-arabic" />
                  </FormField>
                  <FormField label={t('content.metaDescEN')}>
                    <Textarea {...register('metaDescEN')} rows={2} maxLength={160} />
                  </FormField>
                  <FormField label={t('content.metaDescAR')}>
                    <Textarea {...register('metaDescAR')} dir="rtl" rows={2} maxLength={160} className="font-arabic" />
                  </FormField>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            <Button type="submit" className="w-full" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4 me-2" />
                  {t('common.save')}
                </>
              )}
            </Button>
          </aside>

          <div className="flex-1 min-w-0">
            <Card className="p-4 dark:bg-sop-surface dark:border-sop-border min-h-[600px]">
              <Tabs defaultValue="content">
                <TabsList className="mb-6">
                  <TabsTrigger value="content">{t('work.tabContent')}</TabsTrigger>
                  <TabsTrigger value="gallery">{t('work.tabGallery')}</TabsTrigger>
                  <TabsTrigger value="results">{t('work.tabResults')}</TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="space-y-4">
                  <FormField label={t('work.challengeEN')} required error={errors.challengeEN?.message}>
                    <Textarea {...register('challengeEN')} dir="ltr" rows={6} />
                  </FormField>
                  <FormField label={t('work.challengeAR')} required error={errors.challengeAR?.message}>
                    <Textarea {...register('challengeAR')} dir="rtl" rows={6} className="font-arabic" />
                  </FormField>
                  <FormField label={t('work.solutionEN')} required error={errors.solutionEN?.message}>
                    <Textarea {...register('solutionEN')} dir="ltr" rows={6} />
                  </FormField>
                  <FormField label={t('work.solutionAR')} required error={errors.solutionAR?.message}>
                    <Textarea {...register('solutionAR')} dir="rtl" rows={6} className="font-arabic" />
                  </FormField>
                </TabsContent>

                <TabsContent value="gallery">
                  <Controller
                    name="gallery"
                    control={control}
                    render={({ field }) => (
                      <GalleryEditor value={field.value} onChange={field.onChange} />
                    )}
                  />
                </TabsContent>

                <TabsContent value="results" className="space-y-6">
                  <FormField label={t('work.resultsEN')} required error={errors.resultsEN?.message}>
                    <Controller
                      name="resultsEN"
                      control={control}
                      render={({ field }) => (
                        <ResultsField value={field.value} onChange={field.onChange} />
                      )}
                    />
                  </FormField>
                  <FormField label={t('work.resultsAR')} required error={errors.resultsAR?.message}>
                    <Controller
                      name="resultsAR"
                      control={control}
                      render={({ field }) => (
                        <ResultsField value={field.value} onChange={field.onChange} dir="rtl" className="font-arabic" />
                      )}
                    />
                  </FormField>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
