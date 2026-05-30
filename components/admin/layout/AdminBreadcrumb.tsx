'use client'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const SEGMENT_LABELS: Record<string, string> = {
  admin:         'nav.dashboard',
  users:         'nav.users',
  roles:         'nav.roles',
  content:       'nav.content',
  home:          'nav.home',
  about:         'nav.about',
  services:      'nav.services',
  pricing:       'nav.pricing',
  work:          'nav.work',
  contact:       'nav.contact',
  navigation:    'nav.navigation',
  blog:          'nav.blog',
  new:           'blog.newPost',
  revisions:     'blog.revisions',
  announcements: 'nav.announcements',
  media:         'nav.media',
  activity:      'nav.activity',
  settings:      'nav.settings',
  backup:        'nav.backup',
}

export function AdminBreadcrumb() {
  const pathname = usePathname()
  const { t } = useTranslation('admin')

  const segments = pathname.split('/').filter(Boolean)
  const crumbs = segments.map((seg, i) => ({
    label: SEGMENT_LABELS[seg] ? t(SEGMENT_LABELS[seg]) : seg,
    href:  '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }))

  if (crumbs.length <= 1) return null

  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground dark:text-sop-muted">
      {crumbs.map((crumb, i) => (
        <span key={crumb.href} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-50 rtl:rotate-180" />}
          {crumb.isLast ? (
            <span className="text-foreground dark:text-sop-foreground font-medium">
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className={cn(
                'hover:text-foreground dark:hover:text-sop-foreground transition-colors',
                'capitalize'
              )}
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  )
}
