import type { AdminUser } from './types'
import type { PermissionKey } from './permissions'

export function hasPermission(
  user: AdminUser | null,
  permission: PermissionKey,
  rolePermissions: Record<string, string[]>
): boolean {
  if (!user) return false
  if (user.role === 'super_admin') return true
  const perms = rolePermissions[user.role] ?? []
  return perms.includes(permission)
}
