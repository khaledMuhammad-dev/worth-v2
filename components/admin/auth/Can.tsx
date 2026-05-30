'use client'

import type { PermissionKey } from '@/lib/rbac/permissions'
import { useCan } from '@/hooks/useCan'

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: PermissionKey
  children:     React.ReactNode
  fallback?:    React.ReactNode
}) {
  const allowed = useCan(permission)
  if (!allowed) return <>{fallback}</>
  return <>{children}</>
}
