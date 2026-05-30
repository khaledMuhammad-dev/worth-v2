'use client'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface ColorFieldProps {
  value:     string
  onChange:  (v: string) => void
  label?:    string
  error?:    string
  className?: string
}

export function ColorField({ value, onChange, label, error, className }: ColorFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-10 rounded-lg border border-input dark:border-sop-border cursor-pointer p-0.5"
        />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className="font-mono flex-1"
          maxLength={7}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
