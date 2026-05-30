'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard, Activity, Home, Info, Wrench, DollarSign, Briefcase,
  Phone, Inbox, Menu, FileText, Plus, Image as ImageIcon, Megaphone,
  Users, Shield, Settings, Download, LogOut, ChevronLeft, ChevronRight,
  UserCircle, Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSidebarCollapsed, useUIStore } from '@/stores/ui.store'
import { useCurrentUser, useAuthStore } from '@/stores/auth.store'
import { usePermissionsStore } from '@/stores/permissions.store'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'

interface NavItem {
  labelKey:    string
  href:        string
  icon:        React.ElementType
  permission?: string
  exact?:      boolean
}

interface NavSection {
  titleKey: string
  items:    NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
  {
    titleKey: '',
    items: [
      { labelKey: 'nav.dashboard', href: '/admin',          icon: LayoutDashboard, exact: true },
      { labelKey: 'nav.activity',  href: '/admin/activity', icon: Activity, permission: PERMISSIONS.ACTIVITY_VIEW },
    ],
  },
  {
    titleKey: 'nav.content',
    items: [
      { labelKey: 'nav.home',       href: '/admin/content/home',       icon: Home,         permission: PERMISSIONS.CONTENT_HOME_VIEW },
      { labelKey: 'nav.about',      href: '/admin/content/about',      icon: Info,         permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
      { labelKey: 'nav.team',       href: '/admin/content/about/team', icon: UserCircle,   permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
      { labelKey: 'nav.brands',     href: '/admin/content/brands',     icon: Building2,    permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
      { labelKey: 'nav.services',   href: '/admin/content/services',   icon: Wrench,       permission: PERMISSIONS.CONTENT_SERVICES_VIEW },
      { labelKey: 'nav.pricing',    href: '/admin/content/pricing',    icon: DollarSign,   permission: PERMISSIONS.CONTENT_PRICING_VIEW },
      { labelKey: 'nav.work',       href: '/admin/content/work',       icon: Briefcase,    permission: PERMISSIONS.CONTENT_WORK_VIEW },
      { labelKey: 'nav.contact',    href: '/admin/content/contact',    icon: Phone,        permission: PERMISSIONS.CONTENT_CONTACT_VIEW },
      { labelKey: 'nav.submissions', href: '/admin/contacts',          icon: Inbox,        permission: PERMISSIONS.CONTENT_CONTACT_VIEW },
      { labelKey: 'nav.navigation', href: '/admin/content/navigation', icon: Menu,         permission: PERMISSIONS.CONTENT_NAV_VIEW },
    ],
  },
  {
    titleKey: 'nav.blog',
    items: [
      { labelKey: 'nav.allPosts', href: '/admin/blog',     icon: FileText, permission: PERMISSIONS.BLOG_VIEW },
      { labelKey: 'nav.newPost',  href: '/admin/blog/new', icon: Plus,     permission: PERMISSIONS.BLOG_CREATE },
    ],
  },
  {
    titleKey: '',
    items: [
      { labelKey: 'nav.media',         href: '/admin/media',         icon: ImageIcon, permission: PERMISSIONS.MEDIA_VIEW },
      { labelKey: 'nav.announcements', href: '/admin/announcements', icon: Megaphone, permission: PERMISSIONS.ANNOUNCEMENTS_VIEW },
    ],
  },
  {
    titleKey: 'nav.admin',
    items: [
      { labelKey: 'nav.users', href: '/admin/users', icon: Users,  permission: PERMISSIONS.USERS_VIEW },
      { labelKey: 'nav.roles', href: '/admin/roles', icon: Shield, permission: PERMISSIONS.ROLES_VIEW },
    ],
  },
  {
    titleKey: 'nav.system',
    items: [
      { labelKey: 'nav.settings', href: '/admin/settings', icon: Settings, permission: PERMISSIONS.SETTINGS_VIEW },
      { labelKey: 'nav.backup',   href: '/admin/backup',   icon: Download, permission: PERMISSIONS.BACKUP_VIEW },
    ],
  },
]

function NavLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const pathname = usePathname()
  const { t } = useTranslation('admin')
  const user = useCurrentUser()
  const isAuthLoading = useAuthStore((s) => s.isLoading)
  const checkPermission = usePermissionsStore((s) => s.checkPermission)

  // While auth is initialising, show all links (API routes are still protected server-side).
  // Once loaded, hide items the user has no permission for.
  if (!isAuthLoading && item.permission && !checkPermission(user, item.permission as never)) return null

  const isActive = item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + '/')

  const Icon = item.icon
  const label = t(item.labelKey)

  const linkContent = (
    <Link
      href={item.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
        isActive
          ? 'bg-primary/10 text-primary dark:bg-primary/15 dark:text-primary font-medium border-s-2 border-primary'
          : 'text-muted-foreground dark:text-sop-muted hover:bg-muted dark:hover:bg-sop-hover hover:text-foreground dark:hover:text-sop-foreground',
        collapsed && 'justify-center px-2'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    )
  }

  return linkContent
}

interface AdminSidebarProps {
  onLogout: () => void
}

export function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const { t } = useTranslation('admin')
  const collapsed = useSidebarCollapsed()
  const setCollapsed = useUIStore((s) => s.setSidebarCollapsed)
  const user = useCurrentUser()

  return (
    <aside className={cn(
      'hidden lg:flex flex-col bg-white dark:bg-sop-surface border-e border-border-custom dark:border-sop-border transition-all duration-300 shrink-0',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Logo */}
      <div className={cn(
        'flex items-center border-b border-border-custom dark:border-sop-border h-14 px-4',
        collapsed ? 'justify-center' : 'justify-between'
      )}>
        {!collapsed && (
          <Link href="/admin" className="font-bold text-lg dark:text-sop-foreground">
            <span className="text-primary">Worth</span>
            <span className="text-xs text-muted-foreground dark:text-sop-muted ms-1">Admin</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight className="h-4 w-4 rtl:rotate-180" /> : <ChevronLeft className="h-4 w-4 rtl:rotate-180" />}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-3">
        <div className="px-2 space-y-4">
          {NAV_SECTIONS.map((section, si) => (
            <div key={si}>
              {section.titleKey && !collapsed && (
                <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground dark:text-sop-subtle">
                  {t(section.titleKey)}
                </p>
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => (
                  <NavLink key={item.href} item={item} collapsed={collapsed} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* User + Logout */}
      <div className="border-t border-border-custom dark:border-sop-border p-2">
        {!collapsed && user && (
          <div className="flex items-center gap-2 px-2 py-2 mb-1">
            <AvatarWithFallback src={user.photoURL} name={user.displayName} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate dark:text-sop-foreground">{user.displayName}</p>
              <p className="text-[10px] text-muted-foreground dark:text-sop-muted capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
        )}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size={collapsed ? 'icon' : 'sm'}
              className={cn(
                'w-full text-muted-foreground dark:text-sop-muted hover:text-red-600 dark:hover:text-red-400',
                collapsed ? 'h-10 w-10' : 'justify-start gap-2'
              )}
              onClick={onLogout}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{t('nav.logout')}</span>}
            </Button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">{t('nav.logout')}</TooltipContent>}
        </Tooltip>
      </div>
    </aside>
  )
}
