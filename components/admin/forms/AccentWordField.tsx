'use client'

import { useFormContext, useWatch, type FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Sparkles } from 'lucide-react'

interface AccentWordFieldProps {
  nameEN:    string
  nameAR:    string
  headingEN: string
  headingAR: string
}

function getNestedError(errors: FieldErrors, path: string): { message?: string } | undefined {
  const keys = path.split('.')
  let current: unknown = errors
  for (const key of keys) {
    if (!current || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current as { message?: string } | undefined
}

export function AccentWordField({
  nameEN, nameAR, headingEN, headingAR,
}: AccentWordFieldProps) {
  const { t } = useTranslation('admin')
  const { register, formState: { errors } } = useFormContext()

  const currentHeadingEN = useWatch({ name: headingEN }) as string | undefined
  const currentHeadingAR = useWatch({ name: headingAR }) as string | undefined
  const currentAccentEN  = useWatch({ name: nameEN }) as string | undefined
  const currentAccentAR  = useWatch({ name: nameAR }) as string | undefined

  const highlightEN = currentHeadingEN && currentAccentEN
    ? currentHeadingEN.replace(
        new RegExp(`(${currentAccentEN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i'),
        '<mark>$1</mark>'
      )
    : currentHeadingEN

  const highlightAR = currentHeadingAR && currentAccentAR
    ? currentHeadingAR.replace(
        new RegExp(`(${currentAccentAR.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`),
        '<mark>$1</mark>'
      )
    : currentHeadingAR

  const enError = getNestedError(errors, nameEN)
  const arError = getNestedError(errors, nameAR)

  return (
    <div className="rounded-xl border dark:border-sop-border dark:bg-sop-bg/50 p-4 space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Sparkles className="h-4 w-4 text-primary shrink-0" />
        <span className="text-sm font-semibold dark:text-sop-foreground">
          {t('forms.accentWord')}
        </span>
        <span className="text-xs dark:text-sop-muted">
          {t('forms.accentWordHint')}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium dark:text-sop-muted uppercase tracking-wider">
            {t('forms.accentWordEN')}
          </label>
          <input
            {...register(nameEN)}
            dir="ltr"
            placeholder={t('forms.accentWordPlaceholderEN')}
            className="w-full rounded-lg border px-3 py-2 text-sm dark:bg-sop-bg dark:border-sop-border dark:text-sop-foreground dark:placeholder:text-sop-subtle focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          {enError?.message && (
            <p className="text-xs text-red-500">{enError.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium dark:text-sop-muted uppercase tracking-wider">
            {t('forms.accentWordAR')}
          </label>
          <input
            {...register(nameAR)}
            dir="rtl"
            placeholder={t('forms.accentWordPlaceholderAR')}
            className="w-full rounded-lg border px-3 py-2 text-sm font-arabic dark:bg-sop-bg dark:border-sop-border dark:text-sop-foreground dark:placeholder:text-sop-subtle focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-right"
          />
          {arError?.message && (
            <p className="text-xs text-red-500 text-right">{arError.message}</p>
          )}
        </div>
      </div>

      {(currentHeadingEN || currentHeadingAR) && (
        <div className="space-y-2 pt-2 border-t dark:border-sop-border">
          <p className="text-xs dark:text-sop-subtle uppercase tracking-wider">
            {t('forms.preview')}
          </p>

          {currentHeadingEN && (
            <div
              dir="ltr"
              className="text-lg font-bold dark:text-sop-foreground leading-tight [&_mark]:bg-transparent [&_mark]:text-primary [&_mark]:drop-shadow-[0_0_12px_rgba(249,115,22,0.6)] [&_mark]:not-italic"
              dangerouslySetInnerHTML={{ __html: highlightEN ?? '' }}
            />
          )}

          {currentHeadingAR && (
            <div
              dir="rtl"
              className="text-lg font-bold font-arabic dark:text-sop-foreground leading-tight text-right [&_mark]:bg-transparent [&_mark]:text-primary [&_mark]:drop-shadow-[0_0_12px_rgba(249,115,22,0.6)] [&_mark]:not-italic"
              dangerouslySetInnerHTML={{ __html: highlightAR ?? '' }}
            />
          )}
        </div>
      )}
    </div>
  )
}
