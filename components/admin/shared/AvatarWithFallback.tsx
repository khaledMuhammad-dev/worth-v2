import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface AvatarWithFallbackProps {
  src?:       string | null
  name?:      string
  email?:     string
  size?:      'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-12 w-12 text-base' }

export function AvatarWithFallback({ src, name, email, size = 'md', className }: AvatarWithFallbackProps) {
  const fallback = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : email
      ? email[0].toUpperCase()
      : '?'

  return (
    <Avatar className={cn(SIZES[size], className)}>
      {src && <AvatarImage src={src} alt={name ?? email ?? ''} />}
      <AvatarFallback className="bg-primary/10 text-primary dark:bg-sop-purple/20 dark:text-sop-purple font-medium">
        {fallback}
      </AvatarFallback>
    </Avatar>
  )
}
