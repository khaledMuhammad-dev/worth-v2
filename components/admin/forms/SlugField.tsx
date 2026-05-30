'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RefreshCw, Lock, Unlock } from 'lucide-react'
import { slugify } from '@/lib/utils/slugify'
import { cn } from '@/lib/utils'

interface SlugFieldProps {
  value:     string
  onChange:  (v: string) => void
  sourceEN?: string
  error?:    string
  hint?:     string
  className?: string
}

export function SlugField({ value, onChange, sourceEN, error, hint, className }: SlugFieldProps) {
  const { t } = useTranslation('admin')
  const [locked, setLocked] = useState(!!value)

  function regenerate() {
    if (sourceEN) {
      onChange(slugify(sourceEN))
    }
  }

  function handleChange(v: string) {
    onChange(slugify(v))
    setLocked(true)
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={t('forms.slugPlaceholder')}
            className="font-mono text-sm pe-9"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute end-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
            onClick={() => setLocked(!locked)}
          >
            {locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          </Button>
        </div>
        {sourceEN && (
          <Button type="button" variant="secondary" size="icon" onClick={regenerate} title={t('forms.regenerateFromTitle')}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        )}
      </div>
      {hint && !error && <p className="text-xs text-muted-foreground dark:text-sop-muted">{hint}</p>}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
