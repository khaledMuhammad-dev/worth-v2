'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { useMobileDrawerOpen, useUIStore, useAdminLanguage } from '@/stores/ui.store'
import { useCurrentUser } from '@/stores/auth.store'
import { usePermissionsStore } from '@/stores/permissions.store'
import { PERMISSIONS, type PermissionKey } from '@/lib/rbac/permissions'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Activity, Home, Info, Wrench, DollarSign, Briefcase,
  Phone, Inbox, Menu, FileText, Plus, Image as ImageIcon, Megaphone,
  Users, Shield, Settings, Download, LogOut, UserCircle, Building2,
} from 'lucide-react'

const NAV_ITEMS = [
  { labelKey: 'nav.dashboard',    href: '/admin',                   icon: LayoutDashboard, exact: true },
  { labelKey: 'nav.activity',     href: '/admin/activity',          icon: Activity,        permission: PERMISSIONS.ACTIVITY_VIEW },
  { labelKey: 'nav.home',         href: '/admin/content/home',      icon: Home,            permission: PERMISSIONS.CONTENT_HOME_VIEW },
  { labelKey: 'nav.about',        href: '/admin/content/about',     icon: Info,            permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
  { labelKey: 'nav.team',         href: '/admin/content/about/team',icon: UserCircle,      permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
  { labelKey: 'nav.brands',       href: '/admin/content/brands',    icon: Building2,       permission: PERMISSIONS.CONTENT_ABOUT_VIEW },
  { labelKey: 'nav.services',     href: '/admin/content/services',  icon: Wrench,          permission: PERMISSIONS.CONTENT_SERVICES_VIEW },
  { labelKey: 'nav.pricing',      href: '/admin/content/pricing',   icon: DollarSign,      permission: PERMISSIONS.CONTENT_PRICING_VIEW },
  { labelKey: 'nav.work',         href: '/admin/content/work',      icon: Briefcase,       permission: PERMISSIONS.CONTENT_WORK_VIEW },
  { labelKey: 'nav.contact',      href: '/admin/content/contact',   icon: Phone,           permission: PERMISSIONS.CONTENT_CONTACT_VIEW },
  { labelKey: 'nav.submissions',  href: '/admin/contacts',          icon: Inbox,           permission: PERMISSIONS.CONTENT_CONTACT_VIEW },
  { labelKey: 'nav.navigation',   href: '/admin/content/navigation',icon: Menu,            permission: PERMISSIONS.CONTENT_NAV_VIEW },
  { labelKey: 'nav.allPosts',     href: '/admin/blog',              icon: FileText,        permission: PERMISSIONS.BLOG_VIEW },
  { labelKey: 'nav.newPost',      href: '/admin/blog/new',          icon: Plus,            permission: PERMISSIONS.BLOG_CREATE },
  { labelKey: 'nav.media',        href: '/admin/media',             icon: ImageIcon,       permission: PERMISSIONS.MEDIA_VIEW },
  { labelKey: 'nav.announcements',href: '/admin/announcements',     icon: Megaphone,       permission: PERMISSIONS.ANNOUNCEMENTS_VIEW },
  { labelKey: 'nav.users',        href: '/admin/users',             icon: Users,           permission: PERMISSIONS.USERS_VIEW },
  { labelKey: 'nav.roles',        href: '/admin/roles',             icon: Shield,          permission: PERMISSIONS.ROLES_VIEW },
  { labelKey: 'nav.settings',     href: '/admin/settings',          icon: Settings,        permission: PERMISSIONS.SETTINGS_VIEW },
  { labelKey: 'nav.backup',       href: '/admin/backup',            icon: Download,        permission: PERMISSIONS.BACKUP_VIEW },
]

function MobileNavLink({
  item,
  onNavigate,
}: {
  item: (typeof NAV_ITEMS)[number]
  onNavigate: () => void
}) {
  const { t } = useTranslation('admin')
  const pathname = usePathname()
  const user = useCurrentUser()
  const allowed = usePermissionsStore((s) =>
    item.permission ? s.checkPermission(user, item.permission as PermissionKey) : true
  )

  if (item.permission && !allowed) return null

  const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href)
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
        isActive
          ? 'bg-primary/10 text-primary font-medium border-s-2 border-primary'
          : 'text-muted-foreground dark:text-sop-muted hover:bg-muted dark:hover:bg-sop-hover'
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {t(item.labelKey)}
    </Link>
  )
}

export function AdminMobileDrawer({ onLogout }: { onLogout: () => void }) {
  const { t } = useTranslation('admin')
  const isOpen = useMobileDrawerOpen()
  const setOpen = useUIStore((s) => s.setSidebarMobileOpen)
  const user = useCurrentUser()
  const language = useAdminLanguage()

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side={language === 'ar' ? 'right' : 'left'}
        className="w-72 p-0 dark:bg-sop-surface dark:border-sop-border"
      >
        <SheetHeader className="px-4 py-3 border-b dark:border-sop-border">
          <SheetTitle className="text-start">
            <Link href="/admin" onClick={() => setOpen(false)} className="font-bold text-lg">
              <span className="text-primary">Worth</span>
              <span className="text-xs text-muted-foreground ms-1">Admin</span>
            </Link>
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="flex-1 h-[calc(100vh-120px)] py-3">
          <div className="px-2 space-y-0.5">
            {NAV_ITEMS.map((item) => (
              <MobileNavLink
                key={item.href}
                item={item}
                onNavigate={() => setOpen(false)}
              />
            ))}
          </div>
        </ScrollArea>

        <div className="border-t dark:border-sop-border p-3">
          {user && (
            <div className="flex items-center gap-2 px-2 py-2 mb-2">
              <AvatarWithFallback src={user.photoURL} name={user.displayName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate dark:text-sop-foreground">{user.displayName}</p>
                <p className="text-[10px] text-muted-foreground dark:text-sop-muted capitalize">{user.role.replace('_', ' ')}</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-red-600"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4" />
            {t('nav.logout')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
