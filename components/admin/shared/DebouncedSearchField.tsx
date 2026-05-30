'use client'

import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useDebouncedValue, SEARCH_DEBOUNCE_MS } from '@/hooks/useDebouncedValue'
import { cn } from '@/lib/utils'

interface DebouncedSearchFieldProps {
  onSearch:        (value: string) => void
  placeholder?:    string
  className?:      string
  inputClassName?: string
  debounceMs?:     number
  /** Sync input when reset externally */
  externalValue?:  string
}

export function DebouncedSearchField({
  onSearch,
  placeholder,
  className,
  inputClassName,
  debounceMs = SEARCH_DEBOUNCE_MS,
  externalValue,
}: DebouncedSearchFieldProps) {
  const [inputValue, setInputValue] = useState(externalValue ?? '')
  const debouncedValue = useDebouncedValue(inputValue, debounceMs)

  useEffect(() => {
    if (externalValue !== undefined) setInputValue(externalValue)
  }, [externalValue])

  useEffect(() => {
    onSearch(debouncedValue)
  }, [debouncedValue, onSearch])

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-sop-muted pointer-events-none" />
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        className={cn('ps-9', inputClassName)}
      />
    </div>
  )
}
