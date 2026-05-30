'use client'
import { useEffect } from 'react'
import { useForm, FormProvider, Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/admin/forms/FormField'
import { LocaleField } from '@/components/admin/forms/LocaleField'
import { AccentWordField } from '@/components/admin/forms/AccentWordField'
import { ImageField } from '@/components/admin/forms/ImageField'
import { TranslationBadge } from './TranslationBadge'
import { PreviewLink } from './PreviewLink'
import { useContentQuery } from '@/hooks/queries/useContentQuery'
import { useSaveContent } from '@/hooks/mutations/useSaveContent'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { useUIStore } from '@/stores/ui.store'
import { Loader2 } from 'lucide-react'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'
import type { PermissionKey } from '@/lib/rbac/permissions'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { usePermissionsStore } from '@/stores/permissions.store'
import { useCurrentUser } from '@/stores/auth.store'

const PAGE_EDIT_PERMISSION: Record<string, PermissionKey> = {
  about:      PERMISSIONS.CONTENT_ABOUT_EDIT,
  services:   PERMISSIONS.CONTENT_SERVICES_EDIT,
  navigation: PERMISSIONS.CONTENT_NAV_EDIT,
}

interface ContentField {
  nameEN:   string
  nameAR:   string
  labelEN:  string
  labelAR:  string
  type:     'input' | 'textarea'
  rows?:    number
  maxLength?: number
  accentWord?: {
    nameEN: string
    nameAR: string
  }
}

interface ContentFormProps {
  page:       string
  siteHref:   string
  fields:     ContentField[]
  includesSeo?: boolean
}

export function ContentForm({ page, siteHref, fields, includesSeo = true }: ContentFormProps) {
  const { t }  = useTranslation('admin')
  const user = useCurrentUser()
  const editPermission = PAGE_EDIT_PERMISSION[page]
  const canEdit = usePermissionsStore((s) =>
    editPermission ? s.checkPermission(user, editPermission) : true
  )
  const { data, isLoading } = useContentQuery<Record<string, string>>(page)
  const saveMutation = useSaveContent(page)
  const setUnsaved = useUIStore((s) => s.setUnsavedChanges)

  const methods = useForm<Record<string, string>>()
  const { register, handleSubmit, setValue, watch, control, reset, formState: { isDirty } } = methods

  useEffect(() => {
    if (data) {
      Object.entries(data).forEach(([k, v]) => {
        if (typeof v === 'string') setValue(k, v)
      })
      reset(data as Record<string, string>)
    }
  }, [data, setValue, reset])

  useEffect(() => {
    setUnsaved(`content-${page}`, isDirty)
    return () => setUnsaved(`content-${page}`, false)
  }, [isDirty, page, setUnsaved])

  if (isLoading) return <PageLoadingSkeleton />

  function onSubmit(values: Record<string, string>) {
    saveMutation.mutate(values)
  }

  return (
    <FormProvider {...methods}>
      <div>
        <PageHeader title={t(`nav.${page}`)}>
          <TranslationBadge
            enValue={watch(fields[0]?.nameEN)}
            arValue={watch(fields[0]?.nameAR)}
          />
          <PreviewLink href={siteHref} />
        </PageHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <fieldset disabled={!canEdit} className="disabled:opacity-60">
          <Tabs defaultValue="content">
            <TabsList className="mb-4">
              <TabsTrigger value="content">{t('forms.tabs.content')}</TabsTrigger>
              {includesSeo && <TabsTrigger value="seo">{t('forms.tabs.seo')}</TabsTrigger>}
            </TabsList>

            <TabsContent value="content">
              <Card className="p-6 dark:bg-sop-surface dark:border-sop-border space-y-6">
                {fields.map((field) => (
                  <div key={field.nameEN} className="space-y-4">
                    <LocaleField
                      labelEN={field.labelEN}
                      labelAR={field.labelAR}
                      valueEN={watch(field.nameEN) ?? ''}
                      valueAR={watch(field.nameAR) ?? ''}
                      onChangeEN={(v) => setValue(field.nameEN, v, { shouldDirty: true })}
                      onChangeAR={(v) => setValue(field.nameAR, v, { shouldDirty: true })}
                      multiline={field.type === 'textarea'}
                      rows={field.rows}
                      maxLength={field.maxLength}
                    />
                    {field.accentWord && (
                      <AccentWordField
                        nameEN={field.accentWord.nameEN}
                        nameAR={field.accentWord.nameAR}
                        headingEN={field.nameEN}
                        headingAR={field.nameAR}
                      />
                    )}
                  </div>
                ))}
              </Card>
            </TabsContent>

            {includesSeo && (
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
            )}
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
