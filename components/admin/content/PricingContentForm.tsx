'use client'

import { useEffect, useState } from 'react'
import { useForm, FormProvider, Controller, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Loader2, Plus, Pencil, Trash2, Star } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { AccentWordField } from '@/components/admin/forms/AccentWordField'
import { LocaleField } from '@/components/admin/forms/LocaleField'
import { FormField } from '@/components/admin/forms/FormField'
import { TagsField } from '@/components/admin/forms/TagsField'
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
import { slugify } from '@/lib/utils/slugify'
import {
  pricingSchema,
  type PricingInput,
  type PricingPackage,
} from '@/schemas/content/pricing.schema'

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

function newPackageId(name: string, order: number): string {
  const base = slugify(name) || `package-${order + 1}`
  return base
}

function emptyPackage(order: number): PricingPackage {
  return {
    id: `package-${Date.now()}`,
    nameEN: 'New Package',
    nameAR: 'باقة جديدة',
    descriptionEN: 'Package description',
    descriptionAR: 'وصف الباقة',
    basePrice: 10000,
    billingEN: 'one-time',
    billingAR: 'مرة واحدة',
    featured: false,
    isActive: true,
    order,
    featuresEN: ['Feature 1'],
    featuresAR: ['ميزة 1'],
    excludedEN: [],
    excludedAR: [],
    ctaLabelEN: 'Get Started',
    ctaLabelAR: 'ابدأ الآن',
    ctaHref: '/contact',
  }
}

const DEFAULT_PRICING: PricingInput = {
  hero: {
    headingEN: 'Pricing',
    headingAR: 'الأسعار',
    accentWordEN: 'Pricing',
    accentWordAR: 'الأسعار',
    subheadingEN: 'Transparent packages designed to scale with your ambitions.',
    subheadingAR: 'باقات شفافة مصممة لتنمو مع طموحاتك.',
  },
  currencies: {
    EGP: { symbol: 'EGP', rate: 1, isDefault: true, isActive: true },
    USD: { symbol: '$', rate: 0.02, isDefault: false, isActive: true },
    SAR: { symbol: 'SAR', rate: 0.077, isDefault: false, isActive: true },
  },
  packages: [
    emptyPackage(0),
  ],
  faq: [],
  note: { EN: '', AR: '' },
  ctaHref: '/contact',
  metaTitleEN: '',
  metaTitleAR: '',
  metaDescEN: '',
  metaDescAR: '',
  ogImageUrl: '',
}

export function PricingContentForm() {
  const { t } = useTranslation('admin')
  const { data, isLoading } = useContentQuery<PricingInput>('pricing')
  const saveMutation = useSaveContent('pricing')
  const canEdit = useCan(PERMISSIONS.CONTENT_PRICING_EDIT)
  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  const [editingPackageIndex, setEditingPackageIndex] = useState<number | null>(null)
  const [newCurrencyCode, setNewCurrencyCode] = useState('')

  const methods = useForm<PricingInput>({
    resolver: zodResolver(pricingSchema) as Resolver<PricingInput>,
    defaultValues: DEFAULT_PRICING,
  })

  const { register, handleSubmit, setValue, watch, control, reset, formState: { isDirty, errors } } = methods

  const packages = watch('packages') ?? []
  const currencies = watch('currencies') ?? {}
  const faq = watch('faq') ?? []

  useEffect(() => {
    if (data) reset(data)
  }, [data, reset])

  useEffect(() => {
    setUnsaved('content-pricing', isDirty)
    return () => setUnsaved('content-pricing', false)
  }, [isDirty, setUnsaved])

  if (isLoading) return <PageLoadingSkeleton />

  function onSubmit(values: PricingInput) {
    saveMutation.mutate(values as unknown as Record<string, unknown>)
  }

  function setFeaturedPackage(index: number, featured: boolean) {
    const next = packages.map((pkg, i) => ({
      ...pkg,
      featured: featured && i === index,
    }))
    setValue('packages', next, { shouldDirty: true })
  }

  function addPackage() {
    const order = packages.length
    const pkg = emptyPackage(order)
    setValue('packages', [...packages, pkg], { shouldDirty: true })
    setEditingPackageIndex(order)
  }

  function removePackage(index: number) {
    setValue(
      'packages',
      packages.filter((_, i) => i !== index),
      { shouldDirty: true }
    )
    if (editingPackageIndex === index) setEditingPackageIndex(null)
  }

  function updatePackageField<K extends keyof PricingPackage>(
    index: number,
    field: K,
    value: PricingPackage[K]
  ) {
    const next = [...packages]
    next[index] = { ...next[index], [field]: value }
    if (field === 'nameEN' && !next[index].id.startsWith('package-')) {
      next[index].id = newPackageId(String(value), index)
    }
    setValue('packages', next, { shouldDirty: true })
  }

  function addCurrency() {
    const code = newCurrencyCode.trim().toUpperCase()
    if (!code || currencies[code]) return
    const hasDefault = Object.values(currencies).some((c) => c.isDefault)
    setValue(
      'currencies',
      {
        ...currencies,
        [code]: {
          symbol: code,
          rate: 1,
          isDefault: !hasDefault,
          isActive: true,
        },
      },
      { shouldDirty: true }
    )
    setNewCurrencyCode('')
  }

  function removeCurrency(code: string) {
    const { [code]: _removed, ...rest } = currencies
    const entries = Object.entries(rest)
    if (entries.length === 0) return
    const hasDefault = entries.some(([, c]) => c.isDefault)
    if (!hasDefault) {
      const first = entries[0][0]
      rest[first] = { ...rest[first], isDefault: true }
    }
    setValue('currencies', rest, { shouldDirty: true })
  }

  function setDefaultCurrency(code: string) {
    const next: PricingInput['currencies'] = {}
    for (const [k, v] of Object.entries(currencies)) {
      next[k] = { ...v, isDefault: k === code }
    }
    setValue('currencies', next, { shouldDirty: true })
  }

  function addFaqItem() {
    setValue(
      'faq',
      [
        ...faq,
        {
          id: `faq-${Date.now()}`,
          questionEN: '',
          questionAR: '',
          answerEN: '',
          answerAR: '',
        },
      ],
      { shouldDirty: true }
    )
  }

  function removeFaqItem(index: number) {
    setValue(
      'faq',
      faq.filter((_, i) => i !== index),
      { shouldDirty: true }
    )
  }

  const editingPkg =
    editingPackageIndex != null ? packages[editingPackageIndex] : null

  return (
    <FormProvider {...methods}>
      <div>
        <PageHeader title={t('nav.pricing')}>
          <TranslationBadge
            enValue={watch('hero.headingEN')}
            arValue={watch('hero.headingAR')}
          />
          <PreviewLink href="/pricing" />
        </PageHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <fieldset disabled={!canEdit} className="disabled:opacity-60 min-w-0">
          <Tabs defaultValue="hero">
            <TabsList className="mb-4 flex-wrap h-auto">
              <TabsTrigger value="hero">{t('pricingContent.tabs.hero')}</TabsTrigger>
              <TabsTrigger value="packages">{t('pricingContent.tabs.packages')}</TabsTrigger>
              <TabsTrigger value="currencies">{t('pricingContent.tabs.currencies')}</TabsTrigger>
              <TabsTrigger value="faq">{t('pricingContent.tabs.faq')}</TabsTrigger>
              <TabsTrigger value="settings">{t('pricingContent.tabs.settings')}</TabsTrigger>
            </TabsList>

            <TabsContent value="hero" className="space-y-6">
              <SectionCard
                title={t('forms.heading')}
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
            </TabsContent>

            <TabsContent value="packages" className="space-y-4">
              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={addPackage}>
                  <Plus className="h-4 w-4 me-2" />
                  {t('pricingContent.addPackage')}
                </Button>
              </div>

              {errors.packages?.message && (
                <p className="text-sm text-red-500">{String(errors.packages.message)}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {packages.map((pkg, index) => (
                  <Card
                    key={pkg.id}
                    className="p-4 dark:bg-sop-surface dark:border-sop-border"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm dark:text-sop-foreground">
                          {pkg.nameEN}
                        </p>
                        <p className="text-xs text-muted-foreground dark:text-sop-muted">
                          {pkg.id} · EGP {pkg.basePrice.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title={t('pricingContent.featured')}
                          onClick={() => setFeaturedPackage(index, !pkg.featured)}
                        >
                          <Star
                            className={
                              pkg.featured
                                ? 'h-4 w-4 fill-primary text-primary'
                                : 'h-4 w-4 text-muted-foreground'
                            }
                          />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingPackageIndex(index)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={packages.length <= 1}
                          onClick={() => removePackage(index)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <Label className="flex items-center gap-2 dark:text-sop-muted">
                        {t('pricingContent.active')}
                        <Switch
                          checked={pkg.isActive}
                          onCheckedChange={(v) => updatePackageField(index, 'isActive', v)}
                        />
                      </Label>
                      {pkg.featured && (
                        <span className="text-primary font-medium">{t('pricingContent.featured')}</span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="currencies" className="space-y-4">
              {errors.currencies?.message && (
                <p className="text-sm text-red-500">{String(errors.currencies.message)}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(currencies).map(([code, entry]) => (
                  <Card
                    key={code}
                    className="p-4 space-y-3 dark:bg-sop-surface dark:border-sop-border"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold dark:text-sop-foreground">
                        {code}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={Object.keys(currencies).length <= 1}
                        onClick={() => removeCurrency(code)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                    <FormField label={t('pricingContent.symbol')}>
                      <Input
                        value={entry.symbol}
                        onChange={(e) =>
                          setValue(
                            `currencies.${code}.symbol`,
                            e.target.value,
                            { shouldDirty: true }
                          )
                        }
                      />
                    </FormField>
                    <FormField label={t('pricingContent.rate')}>
                      <Input
                        type="number"
                        step="any"
                        min={0}
                        value={entry.rate}
                        onChange={(e) =>
                          setValue(
                            `currencies.${code}.rate`,
                            parseFloat(e.target.value) || 0,
                            { shouldDirty: true }
                          )
                        }
                      />
                    </FormField>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs dark:text-sop-muted">{t('pricingContent.default')}</Label>
                      <Switch
                        checked={entry.isDefault}
                        onCheckedChange={() => setDefaultCurrency(code)}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs dark:text-sop-muted">{t('pricingContent.active')}</Label>
                      <Switch
                        checked={entry.isActive}
                        onCheckedChange={(v) =>
                          setValue(`currencies.${code}.isActive`, v, { shouldDirty: true })
                        }
                      />
                    </div>
                  </Card>
                ))}
              </div>

              <div className="flex gap-2 max-w-xs">
                <Input
                  placeholder={t('pricingContent.currencyCodePlaceholder')}
                  value={newCurrencyCode}
                  onChange={(e) => setNewCurrencyCode(e.target.value.toUpperCase())}
                  maxLength={5}
                />
                <Button type="button" variant="outline" onClick={addCurrency}>
                  {t('pricingContent.add')}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="faq" className="space-y-4">
              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={addFaqItem}>
                  <Plus className="h-4 w-4 me-2" />
                  {t('pricingContent.addFaq')}
                </Button>
              </div>

              {faq.map((item, index) => (
                <SectionCard key={item.id} title={t('pricingContent.faqItem', { index: index + 1 })}>
                  <div className="flex justify-end -mt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFaqItem(index)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500 me-1" />
                      {t('pricingContent.remove')}
                    </Button>
                  </div>
                  <LocaleField
                    labelEN={t('pricingContent.questionEN')}
                    labelAR={t('pricingContent.questionAR')}
                    valueEN={item.questionEN}
                    valueAR={item.questionAR}
                    onChangeEN={(v) => {
                      const next = [...faq]
                      next[index] = { ...next[index], questionEN: v }
                      setValue('faq', next, { shouldDirty: true })
                    }}
                    onChangeAR={(v) => {
                      const next = [...faq]
                      next[index] = { ...next[index], questionAR: v }
                      setValue('faq', next, { shouldDirty: true })
                    }}
                    required
                  />
                  <LocaleField
                    labelEN={t('pricingContent.answerEN')}
                    labelAR={t('pricingContent.answerAR')}
                    valueEN={item.answerEN}
                    valueAR={item.answerAR}
                    onChangeEN={(v) => {
                      const next = [...faq]
                      next[index] = { ...next[index], answerEN: v }
                      setValue('faq', next, { shouldDirty: true })
                    }}
                    onChangeAR={(v) => {
                      const next = [...faq]
                      next[index] = { ...next[index], answerAR: v }
                      setValue('faq', next, { shouldDirty: true })
                    }}
                    multiline
                    required
                  />
                </SectionCard>
              ))}
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <SectionCard title={t('pricingContent.note')}>
                <LocaleField
                  labelEN={t('pricingContent.noteEN')}
                  labelAR={t('pricingContent.noteAR')}
                  valueEN={watch('note.EN') ?? ''}
                  valueAR={watch('note.AR') ?? ''}
                  onChangeEN={(v) => setValue('note.EN', v, { shouldDirty: true })}
                  onChangeAR={(v) => setValue('note.AR', v, { shouldDirty: true })}
                  multiline
                  rows={2}
                />
              </SectionCard>

              <SectionCard title={t('pricingContent.globalCta')}>
                <FormField label={t('pricingContent.defaultContactHref')} error={errors.ctaHref?.message}>
                  <Input {...register('ctaHref')} placeholder="/contact" />
                </FormField>
              </SectionCard>

              <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-4">
                <h3 className="text-sm font-semibold dark:text-sop-foreground">{t('forms.tabs.seo')}</h3>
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
                  <>
                    <Loader2 className="h-4 w-4 animate-spin me-2" />
                    {t('common.saving')}
                  </>
                ) : (
                  t('common.save')
                )}
              </Button>
            </div>
          )}
          </fieldset>
        </form>

        <Sheet
          open={editingPackageIndex != null}
          onOpenChange={(open) => !open && setEditingPackageIndex(null)}
        >
          <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t('pricingContent.editPackage')}</SheetTitle>
              <p className="text-sm text-muted-foreground dark:text-sop-muted">
                {t('pricingContent.editPackageDesc')}
              </p>
            </SheetHeader>

            {editingPkg != null && editingPackageIndex != null && (
              <div className="mt-6 space-y-4">
                <FormField label={t('pricingContent.packageId')}>
                  <Input
                    value={editingPkg.id}
                    onChange={(e) =>
                      updatePackageField(editingPackageIndex, 'id', e.target.value)
                    }
                  />
                </FormField>

                <LocaleField
                  labelEN={t('pricingContent.nameEN')}
                  labelAR={t('pricingContent.nameAR')}
                  valueEN={editingPkg.nameEN}
                  valueAR={editingPkg.nameAR}
                  onChangeEN={(v) => updatePackageField(editingPackageIndex, 'nameEN', v)}
                  onChangeAR={(v) => updatePackageField(editingPackageIndex, 'nameAR', v)}
                  required
                />

                <LocaleField
                  labelEN={t('pricingContent.badgeEN')}
                  labelAR={t('pricingContent.badgeAR')}
                  valueEN={editingPkg.badgeEN ?? ''}
                  valueAR={editingPkg.badgeAR ?? ''}
                  onChangeEN={(v) => updatePackageField(editingPackageIndex, 'badgeEN', v)}
                  onChangeAR={(v) => updatePackageField(editingPackageIndex, 'badgeAR', v)}
                />

                <LocaleField
                  labelEN={t('pricingContent.descriptionEN')}
                  labelAR={t('pricingContent.descriptionAR')}
                  valueEN={editingPkg.descriptionEN}
                  valueAR={editingPkg.descriptionAR}
                  onChangeEN={(v) =>
                    updatePackageField(editingPackageIndex, 'descriptionEN', v)
                  }
                  onChangeAR={(v) =>
                    updatePackageField(editingPackageIndex, 'descriptionAR', v)
                  }
                  multiline
                  required
                />

                <FormField label={t('pricingContent.basePrice')}>
                  <Input
                    type="number"
                    min={1}
                    value={editingPkg.basePrice}
                    onChange={(e) =>
                      updatePackageField(
                        editingPackageIndex,
                        'basePrice',
                        parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </FormField>

                <LocaleField
                  labelEN={t('pricingContent.billingLabelEN')}
                  labelAR={t('pricingContent.billingLabelAR')}
                  valueEN={editingPkg.billingEN}
                  valueAR={editingPkg.billingAR}
                  onChangeEN={(v) => updatePackageField(editingPackageIndex, 'billingEN', v)}
                  onChangeAR={(v) => updatePackageField(editingPackageIndex, 'billingAR', v)}
                />

                <LocaleField
                  labelEN={t('pricingContent.deliveryEN')}
                  labelAR={t('pricingContent.deliveryAR')}
                  valueEN={editingPkg.deliveryEN ?? ''}
                  valueAR={editingPkg.deliveryAR ?? ''}
                  onChangeEN={(v) => updatePackageField(editingPackageIndex, 'deliveryEN', v)}
                  onChangeAR={(v) => updatePackageField(editingPackageIndex, 'deliveryAR', v)}
                />

                <FormField label={t('pricingContent.sortOrder')}>
                  <Input
                    type="number"
                    value={editingPkg.order}
                    onChange={(e) =>
                      updatePackageField(
                        editingPackageIndex,
                        'order',
                        parseInt(e.target.value, 10) || 0
                      )
                    }
                  />
                </FormField>

                <FormField label={t('pricingContent.featuresEN')}>
                  <TagsField
                    value={editingPkg.featuresEN}
                    onChange={(v) =>
                      updatePackageField(editingPackageIndex, 'featuresEN', v)
                    }
                    placeholder={t('pricingContent.addFeatureEN')}
                  />
                </FormField>

                <FormField label={t('pricingContent.featuresAR')}>
                  <TagsField
                    value={editingPkg.featuresAR}
                    onChange={(v) =>
                      updatePackageField(editingPackageIndex, 'featuresAR', v)
                    }
                    placeholder={t('pricingContent.addFeatureAR')}
                  />
                </FormField>

                <FormField label={t('pricingContent.excludedEN')}>
                  <TagsField
                    value={editingPkg.excludedEN}
                    onChange={(v) =>
                      updatePackageField(editingPackageIndex, 'excludedEN', v)
                    }
                  />
                </FormField>

                <FormField label={t('pricingContent.excludedAR')}>
                  <TagsField
                    value={editingPkg.excludedAR}
                    onChange={(v) =>
                      updatePackageField(editingPackageIndex, 'excludedAR', v)
                    }
                  />
                </FormField>

                <LocaleField
                  labelEN={t('pricingContent.ctaLabelEN')}
                  labelAR={t('pricingContent.ctaLabelAR')}
                  valueEN={editingPkg.ctaLabelEN}
                  valueAR={editingPkg.ctaLabelAR}
                  onChangeEN={(v) => updatePackageField(editingPackageIndex, 'ctaLabelEN', v)}
                  onChangeAR={(v) => updatePackageField(editingPackageIndex, 'ctaLabelAR', v)}
                />

                <FormField label={t('pricingContent.ctaHref')}>
                  <Input
                    value={editingPkg.ctaHref}
                    onChange={(e) =>
                      updatePackageField(editingPackageIndex, 'ctaHref', e.target.value)
                    }
                    placeholder="/contact"
                  />
                </FormField>

                <div className="flex justify-end pt-4">
                  <Button type="button" onClick={() => setEditingPackageIndex(null)}>
                    {t('pricingContent.done')}
                  </Button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </FormProvider>
  )
}
