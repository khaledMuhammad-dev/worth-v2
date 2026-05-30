'use client'
import { useState, useEffect } from 'react'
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
import { AuthTransitionOverlay } from '@/components/admin/shared/AuthTransitionOverlay'
import { RoutePermissionGuard } from '@/components/admin/auth/RoutePermissionGuard'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router   = useRouter()
  const language = useAdminLanguage()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Run the async cleanup AFTER the overlay has been painted.
  // useEffect fires post-commit, so by the time `run()` starts its first await,
  // the browser has already rendered the overlay.
  useEffect(() => {
    if (!isLoggingOut) return

    async function run() {
      try { await disablePushNotifications() } catch {}
      try { await clearPresence() } catch {}
      try { await authFetch('/api/admin/auth/session', { method: 'DELETE' }) } catch {}
      useAuthStore.getState().logout()
      router.push('/admin/login')
    }

    run()
  }, [isLoggingOut]) // eslint-disable-line react-hooks/exhaustive-deps

  function handleLogout() {
    setIsLoggingOut(true)
  }

  return (
    <>
    {isLoggingOut && <AuthTransitionOverlay message="Signing out…" />}
    <TooltipProvider delayDuration={300}>
      <div
        className="flex h-screen overflow-hidden bg-surface dark:bg-sop-bg"
        dir={language === 'ar' ? 'rtl' : 'ltr'}
      >
        <AdminSidebar onLogout={handleLogout} />
        <AdminMobileDrawer onLogout={handleLogout} />

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <AdminHeader onLogout={handleLogout} />
          <main className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6 max-w-[1600px] mx-auto">
              <RoutePermissionGuard>
                {children}
              </RoutePermissionGuard>
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
    </>
  )
}
