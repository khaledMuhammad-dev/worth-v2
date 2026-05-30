'use client'
import { Menu, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useUIStore } from '@/stores/ui.store'
import { useCurrentUser } from '@/stores/auth.store'
import { AdminBreadcrumb } from './AdminBreadcrumb'
import { AdminThemeToggle } from './ThemeToggle'
import { AdminLanguageToggle } from './LanguageToggle'
import { NotificationBell } from './NotificationBell'
import { GlobalSearch } from './GlobalSearch'
import { AvatarWithFallback } from '@/components/admin/shared/AvatarWithFallback'
import { StatusBadge } from '@/components/admin/shared/StatusBadge'
import { authFetch } from '@/lib/auth/token'

export function AdminHeader() {
  const { t } = useTranslation('admin')
  const router = useRouter()
  const user = useCurrentUser()
  const setMobileOpen = useUIStore((s) => s.setSidebarMobileOpen)

  async function handleLogout() {
    try {
      await authFetch('/api/admin/auth/session', { method: 'DELETE' })
    } catch {}
    router.push('/admin/login')
  }

  return (
    <header className="h-14 border-b border-border-custom dark:border-sop-border bg-white dark:bg-sop-surface flex items-center px-4 gap-3 shrink-0">
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden h-9 w-9"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Breadcrumb */}
      <div className="hidden sm:block flex-1 min-w-0">
        <AdminBreadcrumb />
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm hidden md:block">
        <GlobalSearch />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1 ms-auto">
        <NotificationBell />
        <AdminThemeToggle />
        <AdminLanguageToggle />

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <AvatarWithFallback src={user?.photoURL} name={user?.displayName} size="sm" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="pb-2">
              <p className="font-medium">{user?.displayName}</p>
              <p className="text-xs text-muted-foreground dark:text-sop-muted truncate">{user?.email}</p>
              {user?.role && (
                <div className="mt-1">
                  <StatusBadge status={user.role} />
                </div>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/admin/settings')}>
              {t('common.profile')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-red-600 dark:text-red-400 focus:text-red-600"
            >
              <LogOut className="h-4 w-4 me-2" />
              {t('nav.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
