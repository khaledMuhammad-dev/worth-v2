'use client'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useTranslation } from 'react-i18next'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { cn } from '@/lib/utils'

interface LocaleFieldProps {
  labelEN:        string
  labelAR:        string
  valueEN:        string
  valueAR:        string
  onChangeEN:     (v: string) => void
  onChangeAR:     (v: string) => void
  errorEN?:       string
  errorAR?:       string
  multiline?:     boolean
  rows?:          number
  maxLength?:     number
  placeholder?:   { en?: string; ar?: string }
  required?:      boolean
  className?:     string
}

export function LocaleField({
  labelEN, labelAR, valueEN, valueAR,
  onChangeEN, onChangeAR, errorEN, errorAR,
  multiline, rows = 3, maxLength, placeholder, required, className,
}: LocaleFieldProps) {
  const { t } = useTranslation('admin')
  const Input_ = multiline ? Textarea : Input

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground dark:text-sop-muted uppercase tracking-wide">
            {required ? '* ' : ''}{t('forms.localeFields')}
          </span>
        </div>
        <TranslationBadge enValue={valueEN} arValue={valueAR} />
      </div>

      {/* English */}
      <div className="space-y-1.5">
        <Label>
          {labelEN}
          {required && <span className="text-red-500 ms-0.5">*</span>}
        </Label>
        <Input_
          dir="ltr"
          value={valueEN}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChangeEN(e.target.value)}
          placeholder={placeholder?.en}
          maxLength={maxLength}
          rows={rows}
          className="font-body"
        />
        {maxLength && (
          <p className="text-xs text-end text-muted-foreground dark:text-sop-muted">
            {valueEN.length}/{maxLength}
          </p>
        )}
        {errorEN && <p className="text-xs text-red-500">{errorEN}</p>}
      </div>

      {/* Arabic */}
      <div className="space-y-1.5">
        <Label>
          {labelAR}
          {required && <span className="text-red-500 ms-0.5">*</span>}
        </Label>
        <Input_
          dir="rtl"
          value={valueAR}
          onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChangeAR(e.target.value)}
          placeholder={placeholder?.ar}
          maxLength={maxLength}
          rows={rows}
          className="font-arabic"
        />
        {maxLength && (
          <p className="text-xs text-start text-muted-foreground dark:text-sop-muted">
            {valueAR.length}/{maxLength}
          </p>
        )}
        {errorAR && <p className="text-xs text-red-500">{errorAR}</p>}
      </div>
    </div>
  )
}
