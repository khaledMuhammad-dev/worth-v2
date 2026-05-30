'use client'
import { useRouter } from 'next/navigation'
import { useAdminLanguage } from '@/stores/ui.store'
import { AdminSidebar } from './AdminSidebar'
import { AdminHeader } from './AdminHeader'
import { AdminMobileDrawer } from './AdminMobileDrawer'
import { authFetch } from '@/lib/auth/token'
import { useAuthStore } from '@/stores/auth.store'
import { disablePushNotifications } from '@/components/admin/notifications/PushPermissionPrompt'
import { clearPresence } from '@/components/admin/presence/PresenceTracker'
import { TooltipProvider } from '@/components/ui/tooltip'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const language = useAdminLanguage()

  async function handleLogout() {
    try {
      await disablePushNotifications()
    } catch {}
    try {
      await clearPresence()
    } catch {}
    try {
      await authFetch('/api/admin/auth/session', { method: 'DELETE' })
    } catch {}
    useAuthStore.getState().logout()
    router.push('/admin/login')
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div
        className="flex h-screen overflow-hidden bg-surface dark:bg-sop-bg"
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <AdminSidebar onLogout={handleLogout} />
        <AdminMobileDrawer onLogout={handleLogout} />

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <AdminHeader />
          <main className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6 max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
