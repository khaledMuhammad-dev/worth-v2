'use client'

import { usePathname } from 'next/navigation'
import { useCurrentUser } from '@/stores/auth.store'
import { usePermissionsStore } from '@/stores/permissions.store'
import { getRouteViewPermission } from '@/lib/rbac/route-permissions'
import { AccessDenied } from '@/components/admin/shared/AccessDenied'

export function RoutePermissionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const user = useCurrentUser()
  const permission = getRouteViewPermission(pathname)
  const allowed = usePermissionsStore((s) =>
    permission ? s.checkPermission(user, permission) : true
  )

  if (permission && !allowed) {
    return <AccessDenied />
  }

  return <>{children}</>
}
