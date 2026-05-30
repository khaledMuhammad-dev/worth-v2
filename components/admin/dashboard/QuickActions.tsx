'use client'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useTranslation } from 'react-i18next'
import { Plus, Megaphone, Users, ExternalLink } from 'lucide-react'

export function QuickActions() {
  const { t } = useTranslation('admin')

  const actions = [
    { label: t('dashboard.newBlogPost'),     href: '/admin/blog/new',     icon: Plus,        variant: 'default' as const },
    { label: t('dashboard.newAnnouncement'), href: '/admin/announcements', icon: Megaphone,   variant: 'secondary' as const },
    { label: t('dashboard.manageUsers'),     href: '/admin/users',         icon: Users,       variant: 'secondary' as const },
    { label: t('dashboard.viewSite'),        href: '/',                    icon: ExternalLink, variant: 'secondary' as const, external: true },
  ]

  return (
    <Card className="p-5 dark:bg-sop-surface dark:border-sop-border">
      <h3 className="font-semibold dark:text-sop-foreground mb-4">{t('dashboard.quickActions')}</h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <Button
            key={action.href}
            variant={action.variant}
            asChild
            className="justify-start gap-2"
          >
            <Link
              href={action.href}
              target={action.external ? '_blank' : undefined}
              rel={action.external ? 'noopener noreferrer' : undefined}
            >
              <action.icon className="h-4 w-4" />
              <span className="text-xs">{action.label}</span>
            </Link>
          </Button>
        ))}
      </div>
    </Card>
  )
}
