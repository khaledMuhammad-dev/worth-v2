'use client'
import { cn } from '@/lib/utils'

interface AuthTransitionOverlayProps {
  message: string
  className?: string
}

export function AuthTransitionOverlay({ message, className }: AuthTransitionOverlayProps) {
  return (
    <div
      className={cn(
        'fixed inset-0 z-[200] flex flex-col items-center justify-center',
        'bg-background/90 dark:bg-sop-bg/90 backdrop-blur-md',
        'animate-in fade-in duration-200',
        className,
      )}
    >
      <div className="flex flex-col items-center gap-5 select-none">
        <span className="text-2xl font-bold tracking-tight">
          <span className="text-primary">Worth</span>
          <span className="text-xs font-normal text-muted-foreground dark:text-sop-muted ms-1.5">Admin</span>
        </span>

        <div className="h-10 w-10 rounded-full border-[3px] border-muted dark:border-sop-border border-t-primary animate-spin" />

        <p className="text-sm font-medium text-muted-foreground dark:text-sop-muted tracking-wide">
          {message}
        </p>
      </div>
    </div>
  )
}
