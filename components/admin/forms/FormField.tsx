import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label:       string
  error?:      string
  required?:   boolean
  hint?:       string
  children:    React.ReactNode
  className?:  string
  htmlFor?:    string
}

export function FormField({ label, error, required, hint, children, className, htmlFor }: FormFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required && <span className="text-red-500 ms-0.5">*</span>}
      </Label>
      {children}
      {hint && !error && (
        <p className="text-xs text-muted-foreground dark:text-sop-muted">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}
