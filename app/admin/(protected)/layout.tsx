import { redirect } from 'next/navigation'
import { ErrorBoundary } from 'react-error-boundary'
import { getSessionUser } from '@/lib/auth/session'
import { adminDb } from '@/lib/firebase/admin'
import { COLLECTIONS } from '@/lib/firebase/collections'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthProvider } from '@/providers/AuthProvider'
import { PermissionsProvider } from '@/providers/PermissionsProvider'
import { AdminShell } from '@/components/admin/layout/AdminShell'
import { AdminErrorFallback } from '@/components/admin/shared/ErrorFallback'
import { PushPermissionPrompt } from '@/components/admin/notifications/PushPermissionPrompt'
import { FirebaseAuthSync } from '@/components/admin/auth/FirebaseAuthSync'
import { PresenceTracker } from '@/components/admin/presence/PresenceTracker'
import { PresenceListener } from '@/components/admin/presence/PresenceListener'
import { PermissionsListener } from '@/components/admin/auth/PermissionsListener'
import { Toaster } from '@/components/ui/sonner'
import { AdminLanguageProvider } from '@/components/admin/layout/AdminLanguageProvider'
import type { AdminUser } from '@/lib/rbac/types'
import type { RoleDefinition } from '@/lib/rbac/types'

export const dynamic = 'force-dynamic'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const sessionUser = await getSessionUser()
  if (!sessionUser) redirect('/admin/login')

  const [userDoc, rolesSnapshot] = await Promise.all([
    adminDb.collection(COLLECTIONS.USERS).doc(sessionUser.uid).get(),
    adminDb.collection(COLLECTIONS.ROLES).get(),
  ])

  if (!userDoc.exists) redirect('/admin/login')

  const user = { uid: userDoc.id, ...userDoc.data() } as AdminUser
  if (!user.isActive) redirect('/admin/login')

  const rolePermissions: Record<string, string[]> = {}
  rolesSnapshot.docs.forEach(d => {
    const data = d.data() as RoleDefinition
    rolePermissions[d.id] = data.permissions ?? []
  })

  return (
    <QueryProvider>
      <AuthProvider user={user}>
        <PermissionsProvider rolePermissions={rolePermissions}>
          <AdminLanguageProvider>
            <AdminShell>
              <ErrorBoundary FallbackComponent={AdminErrorFallback}>
                {children}
              </ErrorBoundary>
            </AdminShell>
            <PushPermissionPrompt />
            <FirebaseAuthSync />
            <PresenceTracker />
            <PresenceListener />
            <PermissionsListener />
            <Toaster richColors position="bottom-right" />
          </AdminLanguageProvider>
        </PermissionsProvider>
      </AuthProvider>
    </QueryProvider>
  )
}
