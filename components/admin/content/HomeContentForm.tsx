'use client'

import { useEffect } from 'react'
import { useForm, FormProvider, Controller, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AccentWordField } from '@/components/admin/forms/AccentWordField'
import { LocaleField } from '@/components/admin/forms/LocaleField'
import { FormField } from '@/components/admin/forms/FormField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { PreviewLink } from '@/components/admin/content/PreviewLink'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'
import { useContentQuery } from '@/hooks/queries/useContentQuery'
import { useSaveContent } from '@/hooks/mutations/useSaveContent'
import { useUIStore } from '@/stores/ui.store'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { homeSchema, type HomeInput } from '@/schemas/content/home.schema'

function SectionCard({
  title,
  badge,
  children,
}: {
  title: string
  badge?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold dark:text-sop-foreground">{title}</h3>
        {badge}
      </div>
      {children}
    </Card>
  )
}

export function HomeContentForm() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useContentQuery<HomeInput>('home')
  const saveMutation = useSaveContent('home')
  const canEdit = useCan(PERMISSIONS.CONTENT_HOME_EDIT)
  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  const methods = useForm<HomeInput>({
    resolver: zodResolver(homeSchema) as Resolver<HomeInput>,
  })

  const { register, handleSubmit, setValue, watch, control, reset, formState: { isDirty, errors } } = methods

  useEffect(() => {
    if (data) reset(data)
  }, [data, reset])

  useEffect(() => {
    setUnsaved('content-home', isDirty)
    return () => setUnsaved('content-home', false)
  }, [isDirty, setUnsaved])

  if (isLoading) return <PageLoadingSkeleton />

  function onSubmit(values: HomeInput) {
    saveMutation.mutate(values as unknown as Record<string, unknown>)
  }

  return (
    <FormProvider {...methods}>
      <div>
        <PageHeader title={t('nav.home')}>
          <TranslationBadge
            enValue={watch('hero.headingEN')}
            arValue={watch('hero.headingAR')}
          />
          <PreviewLink href="/" />
        </PageHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <fieldset disabled={!canEdit} className="disabled:opacity-60 min-w-0">
          <Tabs defaultValue="hero">
            <TabsList className="mb-4 flex-wrap h-auto">
              <TabsTrigger value="hero">{t('homeContent.tabs.hero')}</TabsTrigger>
              <TabsTrigger value="services">{t('homeContent.tabs.services')}</TabsTrigger>
              <TabsTrigger value="process">{t('homeContent.tabs.process')}</TabsTrigger>
              <TabsTrigger value="testimonials">{t('homeContent.tabs.testimonials')}</TabsTrigger>
              <TabsTrigger value="cta">{t('homeContent.tabs.cta')}</TabsTrigger>
              <TabsTrigger value="seo">{t('homeContent.tabs.seo')}</TabsTrigger>
            </TabsList>

            <TabsContent value="hero" className="space-y-6">
              <SectionCard title={t('forms.heading')}
                badge={
                  <TranslationBadge
                    enValue={watch('hero.headingEN')}
                    arValue={watch('hero.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN={t('forms.headingEN')}
                  labelAR={t('forms.headingAR')}
                  valueEN={watch('hero.headingEN') ?? ''}
                  valueAR={watch('hero.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('hero.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('hero.headingAR', v, { shouldDirty: true })}
                  required
                />
                <AccentWordField
                  nameEN="hero.accentWordEN"
                  nameAR="hero.accentWordAR"
                  headingEN="hero.headingEN"
                  headingAR="hero.headingAR"
                />
              </SectionCard>

              <SectionCard title={t('forms.subheading')}>
                <LocaleField
                  labelEN={t('forms.subheadingEN')}
                  labelAR={t('forms.subheadingAR')}
                  valueEN={watch('hero.subheadingEN') ?? ''}
                  valueAR={watch('hero.subheadingAR') ?? ''}
                  onChangeEN={(v) => setValue('hero.subheadingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('hero.subheadingAR', v, { shouldDirty: true })}
                  multiline
                  rows={3}
                />
              </SectionCard>

              <SectionCard title={t('forms.primaryCta')}>
                <LocaleField
                  labelEN={t('forms.buttonLabelEN')}
                  labelAR={t('forms.buttonLabelAR')}
                  valueEN={watch('hero.primaryCtaEN') ?? ''}
                  valueAR={watch('hero.primaryCtaAR') ?? ''}
                  onChangeEN={(v) => setValue('hero.primaryCtaEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('hero.primaryCtaAR', v, { shouldDirty: true })}
                />
                <FormField label={t('forms.linkHref')} error={errors.hero?.primaryCtaHref?.message}>
                  <Input {...register('hero.primaryCtaHref')} placeholder="/contact" />
                </FormField>
              </SectionCard>

              <SectionCard title={t('forms.secondaryCta')}>
                <LocaleField
                  labelEN={t('forms.buttonLabelEN')}
                  labelAR={t('forms.buttonLabelAR')}
                  valueEN={watch('hero.secondaryCtaEN') ?? ''}
                  valueAR={watch('hero.secondaryCtaAR') ?? ''}
                  onChangeEN={(v) => setValue('hero.secondaryCtaEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('hero.secondaryCtaAR', v, { shouldDirty: true })}
                />
                <FormField label={t('forms.linkHref')} error={errors.hero?.secondaryCtaHref?.message}>
                  <Input {...register('hero.secondaryCtaHref')} placeholder="/work" />
                </FormField>
              </SectionCard>
            </TabsContent>

            <TabsContent value="services" className="space-y-6">
              <SectionCard
                title={t('forms.sectionHeading')}
                badge={
                  <TranslationBadge
                    enValue={watch('services.headingEN')}
                    arValue={watch('services.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN={t('forms.headingEN')}
                  labelAR={t('forms.headingAR')}
                  valueEN={watch('services.headingEN') ?? ''}
                  valueAR={watch('services.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('services.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('services.headingAR', v, { shouldDirty: true })}
                />
                <AccentWordField
                  nameEN="services.accentWordEN"
                  nameAR="services.accentWordAR"
                  headingEN="services.headingEN"
                  headingAR="services.headingAR"
                />
              </SectionCard>
            </TabsContent>

            <TabsContent value="process" className="space-y-6">
              <SectionCard
                title={t('forms.sectionHeading')}
                badge={
                  <TranslationBadge
                    enValue={watch('process.headingEN')}
                    arValue={watch('process.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN={t('forms.headingEN')}
                  labelAR={t('forms.headingAR')}
                  valueEN={watch('process.headingEN') ?? ''}
                  valueAR={watch('process.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('process.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('process.headingAR', v, { shouldDirty: true })}
                />
                <AccentWordField
                  nameEN="process.accentWordEN"
                  nameAR="process.accentWordAR"
                  headingEN="process.headingEN"
                  headingAR="process.headingAR"
                />
              </SectionCard>
            </TabsContent>

            <TabsContent value="testimonials" className="space-y-6">
              <SectionCard
                title={t('forms.sectionHeading')}
                badge={
                  <TranslationBadge
                    enValue={watch('testimonials.headingEN')}
                    arValue={watch('testimonials.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN={t('forms.headingEN')}
                  labelAR={t('forms.headingAR')}
                  valueEN={watch('testimonials.headingEN') ?? ''}
                  valueAR={watch('testimonials.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('testimonials.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('testimonials.headingAR', v, { shouldDirty: true })}
                />
                <AccentWordField
                  nameEN="testimonials.accentWordEN"
                  nameAR="testimonials.accentWordAR"
                  headingEN="testimonials.headingEN"
                  headingAR="testimonials.headingAR"
                />
              </SectionCard>
            </TabsContent>

            <TabsContent value="cta" className="space-y-6">
              <SectionCard
                title={t('forms.ctaBanner')}
                badge={
                  <TranslationBadge
                    enValue={watch('cta.headingEN')}
                    arValue={watch('cta.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN={t('forms.headingEN')}
                  labelAR={t('forms.headingAR')}
                  valueEN={watch('cta.headingEN') ?? ''}
                  valueAR={watch('cta.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('cta.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('cta.headingAR', v, { shouldDirty: true })}
                />
                <AccentWordField
                  nameEN="cta.accentWordEN"
                  nameAR="cta.accentWordAR"
                  headingEN="cta.headingEN"
                  headingAR="cta.headingAR"
                />
                <LocaleField
                  labelEN={t('forms.buttonLabelEN')}
                  labelAR={t('forms.buttonLabelAR')}
                  valueEN={watch('cta.buttonEN') ?? ''}
                  valueAR={watch('cta.buttonAR') ?? ''}
                  onChangeEN={(v) => setValue('cta.buttonEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('cta.buttonAR', v, { shouldDirty: true })}
                />
                <FormField label={t('forms.buttonHref')}>
                  <Input {...register('cta.buttonHref')} placeholder="/contact" />
                </FormField>
              </SectionCard>
            </TabsContent>

            <TabsContent value="seo">
              <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4">
                <LocaleField
                  labelEN={t('content.metaTitleEN')}
                  labelAR={t('content.metaTitleAR')}
                  valueEN={watch('metaTitleEN') ?? ''}
                  valueAR={watch('metaTitleAR') ?? ''}
                  onChangeEN={(v) => setValue('metaTitleEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('metaTitleAR', v, { shouldDirty: true })}
                  maxLength={60}
                />
                <LocaleField
                  labelEN={t('content.metaDescEN')}
                  labelAR={t('content.metaDescAR')}
                  valueEN={watch('metaDescEN') ?? ''}
                  valueAR={watch('metaDescAR') ?? ''}
                  onChangeEN={(v) => setValue('metaDescEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('metaDescAR', v, { shouldDirty: true })}
                  multiline
                  maxLength={160}
                />
                <FormField label={t('content.ogImage')}>
                  <Controller
                    name="ogImageUrl"
                    control={control}
                    render={({ field }) => (
                      <ImageField value={field.value ?? ''} onChange={field.onChange} />
                    )}
                  />
                </FormField>
              </Card>
            </TabsContent>
          </Tabs>

          {canEdit && (
            <div className="flex justify-end mt-4">
              <Button type="submit" disabled={!isDirty || saveMutation.isPending}>
                {saveMutation.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('common.saving')}</>
                ) : t('common.save')}
              </Button>
            </div>
          )}
          </fieldset>
        </form>
      </div>
    </FormProvider>
  )
}
