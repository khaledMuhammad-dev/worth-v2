'use client'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { useTranslation } from 'react-i18next'
import { useContentQuery } from '@/hooks/queries/useContentQuery'
import { TranslationBadge } from '@/components/admin/content/TranslationBadge'
import { formatRelative } from '@/lib/utils/timezone'
import { ChevronRight } from 'lucide-react'

const PAGES: {
  key: string
  path: string
  labelEN: string
  labelAR: string
  nested?: boolean
}[] = [
  { key: 'home',       path: '/admin/content/home',       labelEN: 'heroTitleEN', labelAR: 'heroTitleAR' },
  { key: 'about',      path: '/admin/content/about',      labelEN: 'heroTitleEN', labelAR: 'heroTitleAR' },
  { key: 'services',   path: '/admin/content/services',   labelEN: 'heroTitleEN', labelAR: 'heroTitleAR' },
  { key: 'pricing',    path: '/admin/content/pricing',    labelEN: 'heroTitleEN', labelAR: 'heroTitleAR' },
  { key: 'work',       path: '/admin/content/work',       labelEN: 'heroTitleEN', labelAR: 'heroTitleAR' },
  { key: 'contact',    path: '/admin/content/contact',    labelEN: 'hero.headingEN', labelAR: 'hero.headingAR', nested: true },
]

function PageRow({ page }: { page: typeof PAGES[0] }) {
  const { data } = useContentQuery<Record<string, unknown>>(page.key)

  const enValue = page.nested
    ? (data?.hero as Record<string, string> | undefined)?.headingEN
    : (data?.[page.labelEN] as string | undefined)
  const arValue = page.nested
    ? (data?.hero as Record<string, string> | undefined)?.headingAR
    : (data?.[page.labelAR] as string | undefined)

  return (
    <Link
      href={page.path}
      className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted dark:hover:bg-sop-hover transition-colors"
    >
      <div className="flex items-center gap-3">
        <span className="text-sm capitalize dark:text-sop-foreground">{page.key}</span>
        <TranslationBadge enValue={enValue} arValue={arValue} />
      </div>
      <div className="flex items-center gap-2">
        {typeof data?.updatedAt === 'string' && (
          <span className="text-xs text-muted-foreground dark:text-sop-subtle">
            {formatRelative(data.updatedAt)}
          </span>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground rtl:rotate-180" />
      </div>
    </Link>
  )
}

export function ContentChecklist() {
  const { t } = useTranslation('admin')

  return (
    <Card className="p-5 dark:bg-sop-surface dark:border-sop-border">
      <h3 className="font-semibold dark:text-sop-foreground mb-3">{t('dashboard.contentChecklist')}</h3>
      <div className="divide-y dark:divide-sop-border/50 -mx-3">
        {PAGES.map(p => <PageRow key={p.key} page={p} />)}
      </div>
    </Card>
  )
}
