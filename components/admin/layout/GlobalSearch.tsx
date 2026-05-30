'use client'
import { useState, useCallback } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'

export function GlobalSearch() {
  const { t } = useTranslation('admin')
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      router.push(`/admin/blog?q=${encodeURIComponent(query.trim())}`)
      setQuery('')
    }
  }, [query, router])

  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-sop-muted pointer-events-none" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t('common.search') + '...'}
        className="ps-9 h-9 bg-muted dark:bg-sop-elevated border-0 focus-visible:ring-1"
      />
    </div>
  )
}
