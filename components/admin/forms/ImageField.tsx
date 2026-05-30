'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ImageIcon, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ImageFieldProps {
  value:      string
  onChange:   (v: string) => void
  label?:     string
  error?:     string
  className?: string
}

export function ImageField({ value, onChange, label, error, className }: ImageFieldProps) {
  const { t } = useTranslation('admin')
  const [preview, setPreview] = useState(value)

  function handleChange(v: string) {
    onChange(v)
    setPreview(v)
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="https://..."
          className="flex-1"
        />
        {value && (
          <Button variant="ghost" size="icon" onClick={() => handleChange('')}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {preview && (
        <div className="relative rounded-lg overflow-hidden border dark:border-sop-border aspect-video max-h-40 bg-muted dark:bg-sop-elevated">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt={t('forms.imagePreviewAlt')}
            className="w-full h-full object-cover"
            onError={() => setPreview('')}
          />
        </div>
      )}

      {!preview && (
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed dark:border-sop-border h-24 text-muted-foreground dark:text-sop-muted">
          <div className="flex flex-col items-center gap-1">
            <ImageIcon className="h-6 w-6" />
            <p className="text-xs">{t('forms.enterUrlToPreview')}</p>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
