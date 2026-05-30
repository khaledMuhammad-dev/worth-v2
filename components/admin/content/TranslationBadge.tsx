import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TranslationBadgeProps {
  enValue: string | undefined | null
  arValue: string | undefined | null
  className?: string
}

export function TranslationBadge({ enValue, arValue, className }: TranslationBadgeProps) {
  const enComplete = Boolean(enValue?.trim())
  const arComplete = Boolean(arValue?.trim())

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className={cn(
        'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold',
        enComplete
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      )}>
        {enComplete ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
        EN
      </span>
      <span className={cn(
        'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold',
        arComplete
          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      )}>
        {arComplete ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
        AR
      </span>
    </div>
  )
}
