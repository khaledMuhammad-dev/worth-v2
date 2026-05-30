'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useBlogPostQuery } from '@/hooks/queries/useBlogQuery'
import { useSaveBlogPost } from '@/hooks/mutations/useSaveBlogPost'
import { blogSchema, type BlogFormValues } from '@/schemas/blog.schema'
import { slugify } from '@/lib/utils/slugify'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FormField } from '@/components/admin/forms/FormField'
import { SlugField } from '@/components/admin/forms/SlugField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { TagsField } from '@/components/admin/forms/TagsField'
import { DateTimeField } from '@/components/admin/forms/DateTimeField'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { PreviewLink } from '@/components/admin/content/PreviewLink'
import { ArrowLeft, ChevronDown, Loader2, Save } from 'lucide-react'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'
import { toast } from 'sonner'
import { useUIStore } from '@/stores/ui.store'
import { useCurrentUser } from '@/stores/auth.store'
import { formatRelative } from '@/lib/utils/timezone'
import { cn } from '@/lib/utils'

export default function BlogEditorPage() {
  const { t }  = useTranslation('admin')
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const user   = useCurrentUser()
  const isNew  = slug === 'new'

  const { data, isLoading } = useBlogPostQuery(isNew ? '' : slug)
  const saveMutation = useSaveBlogPost(isNew ? undefined : slug)

  const [content, setContent] = useState('')
  const [autoSaveTime, setAutoSaveTime] = useState<string | null>(null)
  const autoSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, control, watch, setValue, formState: { errors, isDirty } } = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema) as any,
    defaultValues: {
      author:    user?.displayName ?? '',
      status:    'draft',
      tags:      [],
      titleEN:   '',
      titleAR:   '',
      slug:      '',
      excerptEN: '',
      excerptAR: '',
      metaTitleEN: '',
      metaTitleAR: '',
      metaDescEN: '',
      metaDescAR: '',
    },
  })

  useEffect(() => {
    if (data && !isNew) {
      const { content: c, ...meta } = data as BlogFormValues & { content: string }
      Object.entries(meta).forEach(([k, v]) => {
        if (v !== undefined) setValue(k as keyof BlogFormValues, v as never)
      })
      setContent(c ?? '')
    }
  }, [data, isNew, setValue])

  useEffect(() => {
    setUnsaved('blog-editor', isDirty)
    return () => setUnsaved('blog-editor', false)
  }, [isDirty, setUnsaved])

  // Auto-save every 60s
  useEffect(() => {
    if (!isDirty) return
    if (autoSaveRef.current) clearTimeout(autoSaveRef.current)
    autoSaveRef.current = setTimeout(() => {
      toast.info(t('common.autoSaved'), { duration: 2000 })
      setAutoSaveTime(new Date().toISOString())
    }, 60_000)
    return () => { if (autoSaveRef.current) clearTimeout(autoSaveRef.current) }
  }, [isDirty, t])

  const titleEN  = watch('titleEN')
  const titleAR  = watch('titleAR')
  const status   = watch('status')

  useEffect(() => {
    if (isNew && titleEN) {
      setValue('slug', slugify(titleEN))
    }
  }, [titleEN, isNew, setValue])

  function onSubmit(values: BlogFormValues) {
    saveMutation.mutate({ ...values, content }, {
      onSuccess: (res) => {
        if (isNew && res?.slug) {
          router.replace(`/admin/blog/${res.slug}`)
        }
      },
    })
  }

  if (isLoading) return <PageLoadingSkeleton />

  const wordCount = content.split(/\s+/).filter(Boolean).length
  const readTime  = Math.max(1, Math.ceil(wordCount / 200))

  return (
    <div>
      <PageHeader title={isNew ? t('blog.newPost') : t('blog.editPost')}>
        <Button variant="secondary" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 me-2" />
          {t('common.back')}
        </Button>
        {!isNew && <PreviewLink href={`/insights/${slug}`} />}
      </PageHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* LEFT PANEL */}
          <aside className="w-full lg:w-80 shrink-0 space-y-4">
            <Card className="p-4 space-y-4 dark:bg-sop-surface dark:border-sop-border">
              {/* Translation badges */}
              <TranslationBadge enValue={titleEN} arValue={titleAR} />

              <FormField label={t('blog.titleEN')} required error={errors.titleEN?.message}>
                <Input {...register('titleEN')} dir="ltr" />
              </FormField>

              <FormField label={t('blog.titleAR')} required error={errors.titleAR?.message}>
                <Input {...register('titleAR')} dir="rtl" className="font-arabic" />
              </FormField>

              <FormField label={t('blog.slug')} required error={errors.slug?.message}>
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

              <FormField label={t('blog.excerptEN')} error={errors.excerptEN?.message}>
                <Textarea {...register('excerptEN')} dir="ltr" rows={2} maxLength={160} />
                <p className="text-xs text-end text-muted-foreground dark:text-sop-muted">{watch('excerptEN')?.length ?? 0}/160</p>
              </FormField>

              <FormField label={t('blog.excerptAR')} error={errors.excerptAR?.message}>
                <Textarea {...register('excerptAR')} dir="rtl" rows={2} maxLength={160} className="font-arabic" />
              </FormField>

              <FormField label={t('blog.coverImage')}>
                <Controller
                  name="coverUrl"
                  control={control}
                  render={({ field }) => (
                    <ImageField value={field.value ?? ''} onChange={field.onChange} />
                  )}
                />
              </FormField>

              <FormField label={t('blog.author')} required error={errors.author?.message}>
                <Input {...register('author')} />
              </FormField>

              <FormField label={t('blog.tags')}>
                <Controller
                  name="tags"
                  control={control}
                  render={({ field }) => (
                    <TagsField value={field.value} onChange={field.onChange} />
                  )}
                />
              </FormField>

              <FormField label={t('blog.status')} required error={errors.status?.message}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">{t('blog.draft')}</SelectItem>
                        <SelectItem value="published">{t('blog.published')}</SelectItem>
                        <SelectItem value="scheduled">{t('blog.scheduled')}</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>

              {status === 'scheduled' && (
                <FormField label={t('blog.scheduleDate')} error={errors.publishedAt?.message}>
                  <Controller
                    name="publishedAt"
                    control={control}
                    render={({ field }) => (
                      <DateTimeField value={field.value ?? ''} onChange={field.onChange} error={errors.publishedAt?.message} />
                    )}
                  />
                </FormField>
              )}

              {/* SEO Collapsible */}
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" size="sm" className="w-full justify-between">
                    {t('blog.seoSection')}
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 pt-2">
                  <FormField label={t('blog.metaTitleEN')}>
                    <Input {...register('metaTitleEN')} maxLength={60} />
                  </FormField>
                  <FormField label={t('blog.metaTitleAR')}>
                    <Input {...register('metaTitleAR')} dir="rtl" maxLength={60} className="font-arabic" />
                  </FormField>
                  <FormField label={t('blog.metaDescEN')}>
                    <Textarea {...register('metaDescEN')} rows={2} maxLength={160} />
                  </FormField>
                  <FormField label={t('blog.metaDescAR')}>
                    <Textarea {...register('metaDescAR')} dir="rtl" rows={2} maxLength={160} className="font-arabic" />
                  </FormField>
                  <FormField label={t('blog.ogImage')}>
                    <Controller
                      name="ogImageUrl"
                      control={control}
                      render={({ field }) => (
                        <ImageField value={field.value ?? ''} onChange={field.onChange} />
                      )}
                    />
                  </FormField>
                </CollapsibleContent>
              </Collapsible>
            </Card>

            {/* Word count + auto-save */}
            <div className="text-xs text-muted-foreground dark:text-sop-muted space-y-1 px-1">
              <p>{wordCount} words · ~{readTime} min read</p>
              {autoSaveTime && <p>{t('common.lastSaved', { time: formatRelative(autoSaveTime) })}</p>}
            </div>

            {/* Save buttons */}
            <div className="flex gap-2">
              <Button
                type="submit"
                variant="secondary"
                className="flex-1"
                disabled={saveMutation.isPending}
                onClick={() => setValue('status', 'draft')}
              >
                {t('blog.saveDraft')}
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={saveMutation.isPending}
                onClick={() => setValue('status', 'published')}
              >
                {saveMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : t('blog.publish')}
              </Button>
            </div>
          </aside>

          {/* RIGHT PANEL — Editor */}
          <div className="flex-1 min-w-0">
            <Card className="p-4 dark:bg-sop-surface dark:border-sop-border min-h-[600px]">
              <Label className="mb-2 block">{t('blog.contentLabel')}</Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('blog.contentPlaceholder')}
                className="min-h-[500px] font-mono text-sm resize-y"
                dir="ltr"
              />
              <p className="text-xs text-muted-foreground dark:text-sop-muted mt-2">
                {t('blog.markdownHint')}
              </p>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
