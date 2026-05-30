'use client'

import { useCurrentUser } from '@/stores/auth.store'
import { useCheckPermission } from '@/stores/permissions.store'
import type { PermissionKey } from '@/lib/rbac/permissions'

export function useCan(permission: PermissionKey): boolean {
  const user = useCurrentUser()
  return useCheckPermission(user, permission)
}
