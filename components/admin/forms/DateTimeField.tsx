'use client'
import { Input } from '@/components/ui/input'
import { Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DateTimeFieldProps {
  value:     string
  onChange:  (v: string) => void
  error?:    string
  className?: string
}

export function DateTimeField({ value, onChange, error, className }: DateTimeFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="relative">
        <Input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pe-9"
        />
        <Clock className="absolute end-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-sop-muted pointer-events-none" />
      </div>
      <p className="text-xs text-muted-foreground dark:text-sop-muted flex items-center gap-1">
        <Clock className="h-3 w-3" />
        Cairo time (GMT+3)
      </p>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
