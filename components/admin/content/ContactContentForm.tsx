'use client'

import { useEffect } from 'react'
import { useForm, FormProvider, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import {
  contactContentSchema,
  mergeContactContent,
  DEFAULT_CONTACT,
  type ContactContentInput,
  socialPlatformSchema,
} from '@/schemas/content/contact.schema'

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

const PLATFORMS = socialPlatformSchema.options

export function ContactContentForm() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useContentQuery<Record<string, unknown>>('contact')
  const saveMutation = useSaveContent('contact')
  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  const methods = useForm<ContactContentInput>({
    resolver: zodResolver(contactContentSchema) as Resolver<ContactContentInput>,
    defaultValues: DEFAULT_CONTACT,
  })

  const { register, handleSubmit, setValue, watch, reset, formState: { isDirty, errors } } = methods

  useEffect(() => {
    if (data) reset(mergeContactContent(data))
  }, [data, reset])

  useEffect(() => {
    setUnsaved('content-contact', isDirty)
    return () => setUnsaved('content-contact', false)
  }, [isDirty, setUnsaved])

  if (isLoading) return <PageLoadingSkeleton />

  function onSubmit(values: ContactContentInput) {
    saveMutation.mutate(values as unknown as Record<string, unknown>)
  }

  const socials = watch('getInTouch.socials') ?? []

  function addSocial() {
    setValue(
      'getInTouch.socials',
      [...socials, { platform: 'instagram' as const, url: '' }],
      { shouldDirty: true }
    )
  }

  function removeSocial(index: number) {
    setValue(
      'getInTouch.socials',
      socials.filter((_, i) => i !== index),
      { shouldDirty: true }
    )
  }

  return (
    <FormProvider {...methods}>
      <div>
        <PageHeader title={t('nav.contact')}>
          <TranslationBadge
            enValue={watch('hero.headingEN')}
            arValue={watch('hero.headingAR')}
          />
          <PreviewLink href="/contact" />
        </PageHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs defaultValue="hero">
            <TabsList className="mb-4 flex-wrap h-auto">
              <TabsTrigger value="hero">{t('contactContent.tabs.hero')}</TabsTrigger>
              <TabsTrigger value="getInTouch">{t('contactContent.tabs.getInTouch')}</TabsTrigger>
              <TabsTrigger value="formFields">{t('contactContent.tabs.formFields')}</TabsTrigger>
              <TabsTrigger value="booking">{t('contactContent.tabs.booking')}</TabsTrigger>
              <TabsTrigger value="seo">SEO</TabsTrigger>
            </TabsList>

            <TabsContent value="hero" className="space-y-6">
              <SectionCard
                title={t('contactContent.heroHeading')}
                badge={
                  <TranslationBadge
                    enValue={watch('hero.headingEN')}
                    arValue={watch('hero.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN="Heading (EN)"
                  labelAR="Heading (AR)"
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

              <SectionCard title={t('contactContent.heroSubheading')}>
                <LocaleField
                  labelEN="Subheading (EN)"
                  labelAR="Subheading (AR)"
                  valueEN={watch('hero.subheadingEN') ?? ''}
                  valueAR={watch('hero.subheadingAR') ?? ''}
                  onChangeEN={(v) => setValue('hero.subheadingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('hero.subheadingAR', v, { shouldDirty: true })}
                  multiline
                  rows={2}
                  required
                />
              </SectionCard>
            </TabsContent>

            <TabsContent value="getInTouch" className="space-y-6">
              <SectionCard
                title={t('contactContent.sectionHeading')}
                badge={
                  <TranslationBadge
                    enValue={watch('getInTouch.headingEN')}
                    arValue={watch('getInTouch.headingAR')}
                  />
                }
              >
                <LocaleField
                  labelEN="Section heading (EN)"
                  labelAR="Section heading (AR)"
                  valueEN={watch('getInTouch.headingEN') ?? ''}
                  valueAR={watch('getInTouch.headingAR') ?? ''}
                  onChangeEN={(v) => setValue('getInTouch.headingEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('getInTouch.headingAR', v, { shouldDirty: true })}
                  required
                />
              </SectionCard>

              <SectionCard title={t('contactContent.contactDetails')}>
                <FormField label="Email" error={errors.getInTouch?.email?.message}>
                  <Input {...register('getInTouch.email')} type="email" />
                </FormField>
                <FormField label="Phone" error={errors.getInTouch?.phone?.message}>
                  <Input {...register('getInTouch.phone')} type="tel" />
                </FormField>
                <LocaleField
                  labelEN="Address (EN)"
                  labelAR="Address (AR)"
                  valueEN={watch('getInTouch.addressEN') ?? ''}
                  valueAR={watch('getInTouch.addressAR') ?? ''}
                  onChangeEN={(v) => setValue('getInTouch.addressEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('getInTouch.addressAR', v, { shouldDirty: true })}
                  required
                />
                <LocaleField
                  labelEN="Working hours (EN)"
                  labelAR="Working hours (AR)"
                  valueEN={watch('getInTouch.workingHoursEN') ?? ''}
                  valueAR={watch('getInTouch.workingHoursAR') ?? ''}
                  onChangeEN={(v) => setValue('getInTouch.workingHoursEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('getInTouch.workingHoursAR', v, { shouldDirty: true })}
                  required
                />
              </SectionCard>

              <SectionCard title={t('contactContent.googleMaps')}>
                <FormField
                  label={t('contactContent.mapEmbedUrl')}
                  error={errors.getInTouch?.mapEmbedUrl?.message}
                >
                  <Input {...register('getInTouch.mapEmbedUrl')} placeholder="https://www.google.com/maps/embed?..." />
                </FormField>
                <FormField
                  label={t('contactContent.mapDirectUrl')}
                  error={errors.getInTouch?.mapDirectUrl?.message}
                >
                  <Input {...register('getInTouch.mapDirectUrl')} placeholder="https://maps.google.com/?q=..." />
                </FormField>
                <LocaleField
                  labelEN="Open in Maps label (EN)"
                  labelAR="Open in Maps label (AR)"
                  valueEN={watch('getInTouch.mapLabelEN') ?? ''}
                  valueAR={watch('getInTouch.mapLabelAR') ?? ''}
                  onChangeEN={(v) => setValue('getInTouch.mapLabelEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('getInTouch.mapLabelAR', v, { shouldDirty: true })}
                  required
                />
              </SectionCard>

              <SectionCard title={t('contactContent.socialLinks')}>
                <div className="space-y-3">
                  {socials.map((social, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <div className="w-36 shrink-0">
                        <Label className="sr-only">Platform</Label>
                        <Select
                          value={social.platform}
                          onValueChange={(v) =>
                            setValue(`getInTouch.socials.${index}.platform`, v as typeof social.platform, {
                              shouldDirty: true,
                            })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {PLATFORMS.map((p) => (
                              <SelectItem key={p} value={p}>
                                {p}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex-1">
                        <Input
                          {...register(`getInTouch.socials.${index}.url`)}
                          placeholder="https://..."
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeSocial(index)}
                        aria-label="Remove social link"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addSocial}>
                  <Plus className="h-4 w-4 me-2" />
                  {t('contactContent.addSocial')}
                </Button>
              </SectionCard>
            </TabsContent>

            <TabsContent value="formFields" className="space-y-6">
              <SectionCard title={t('contactContent.formLabels')}>
                <LocaleField
                  labelEN="Name label (EN)"
                  labelAR="Name label (AR)"
                  valueEN={watch('formFields.nameEN') ?? ''}
                  valueAR={watch('formFields.nameAR') ?? ''}
                  onChangeEN={(v) => setValue('formFields.nameEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('formFields.nameAR', v, { shouldDirty: true })}
                  required
                />
                <LocaleField
                  labelEN="Email label (EN)"
                  labelAR="Email label (AR)"
                  valueEN={watch('formFields.emailEN') ?? ''}
                  valueAR={watch('formFields.emailAR') ?? ''}
                  onChangeEN={(v) => setValue('formFields.emailEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('formFields.emailAR', v, { shouldDirty: true })}
                  required
                />
                <LocaleField
                  labelEN="Package / service label (EN)"
                  labelAR="Package / service label (AR)"
                  valueEN={watch('formFields.serviceEN') ?? ''}
                  valueAR={watch('formFields.serviceAR') ?? ''}
                  onChangeEN={(v) => setValue('formFields.serviceEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('formFields.serviceAR', v, { shouldDirty: true })}
                  required
                />
                <LocaleField
                  labelEN="Message label (EN)"
                  labelAR="Message label (AR)"
                  valueEN={watch('formFields.messageEN') ?? ''}
                  valueAR={watch('formFields.messageAR') ?? ''}
                  onChangeEN={(v) => setValue('formFields.messageEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('formFields.messageAR', v, { shouldDirty: true })}
                  required
                />
                <LocaleField
                  labelEN="Submit button (EN)"
                  labelAR="Submit button (AR)"
                  valueEN={watch('formFields.submitEN') ?? ''}
                  valueAR={watch('formFields.submitAR') ?? ''}
                  onChangeEN={(v) => setValue('formFields.submitEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('formFields.submitAR', v, { shouldDirty: true })}
                  required
                />
              </SectionCard>
            </TabsContent>

            <TabsContent value="booking" className="space-y-6">
              <SectionCard title={t('contactContent.bookingUrl')}>
                <FormField
                  label={t('contactContent.bookingUrlHint')}
                  error={errors.bookingUrl?.message}
                >
                  <Input
                    {...register('bookingUrl')}
                    placeholder="https://calendly.com/your-link"
                  />
                </FormField>
              </SectionCard>
            </TabsContent>

            <TabsContent value="seo" className="space-y-6">
              <SectionCard title="SEO">
                <LocaleField
                  labelEN="Meta title (EN)"
                  labelAR="Meta title (AR)"
                  valueEN={watch('seo.metaTitleEN') ?? ''}
                  valueAR={watch('seo.metaTitleAR') ?? ''}
                  onChangeEN={(v) => setValue('seo.metaTitleEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('seo.metaTitleAR', v, { shouldDirty: true })}
                />
                <LocaleField
                  labelEN="Meta description (EN)"
                  labelAR="Meta description (AR)"
                  valueEN={watch('seo.metaDescEN') ?? ''}
                  valueAR={watch('seo.metaDescAR') ?? ''}
                  onChangeEN={(v) => setValue('seo.metaDescEN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('seo.metaDescAR', v, { shouldDirty: true })}
                  multiline
                  rows={2}
                />
                <ImageField
                  label="OG Image"
                  value={watch('seo.ogImageUrl') ?? ''}
                  onChange={(v) => setValue('seo.ogImageUrl', v, { shouldDirty: true })}
                />
              </SectionCard>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex justify-end">
            <Button type="submit" disabled={saveMutation.isPending || !isDirty}>
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 me-2 animate-spin" />
                  {t('common.saving')}
                </>
              ) : (
                t('common.save')
              )}
            </Button>
          </div>
        </form>
      </div>
    </FormProvider>
  )
}
