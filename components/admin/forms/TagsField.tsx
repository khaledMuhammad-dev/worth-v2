'use client'
import { useState, KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TagsFieldProps {
  value:     string[]
  onChange:  (tags: string[]) => void
  error?:    string
  className?: string
  placeholder?: string
}

export function TagsField({ value, onChange, error, className, placeholder }: TagsFieldProps) {
  const { t } = useTranslation('admin')
  const [input, setInput] = useState('')

  function addTag(tag: string) {
    const trimmed = tag.trim().toLowerCase()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setInput('')
  }

  function removeTag(tag: string) {
    onChange(value.filter(t => t !== tag))
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (['Enter', ',', 'Tab'].includes(e.key)) {
      e.preventDefault()
      addTag(input)
    } else if (e.key === 'Backspace' && !input && value.length > 0) {
      removeTag(value[value.length - 1])
    }
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex flex-wrap gap-1.5 min-h-10 p-2 rounded-lg border border-input dark:border-sop-border bg-background dark:bg-sop-bg focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-md bg-primary/10 dark:bg-sop-purple/15 text-primary dark:text-sop-purple px-2 py-0.5 text-xs font-medium"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-primary-dark transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => input && addTag(input)}
          placeholder={value.length === 0 ? (placeholder ?? t('forms.tagsPlaceholder')) : undefined}
          className="border-0 p-0 h-6 flex-1 min-w-[120px] focus-visible:ring-0 focus-visible:ring-offset-0 text-xs bg-transparent"
        />
      </div>
      <p className="text-xs text-muted-foreground dark:text-sop-muted">{t('forms.tagsHint')}</p>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
