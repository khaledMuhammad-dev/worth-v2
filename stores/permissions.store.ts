'use client'
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { hasPermission } from '@/lib/rbac/has-permission'
import type { AdminUser } from '@/lib/rbac/types'
import type { PermissionKey } from '@/lib/rbac/permissions'

interface PermissionsState {
  rolePermissions: Record<string, string[]>
}

interface PermissionsActions {
  setRolePermissions: (perms: Record<string, string[]>) => void
  checkPermission: (user: AdminUser | null, permission: PermissionKey) => boolean
}

export const usePermissionsStore = create<PermissionsState & PermissionsActions>()(
  immer((set, get) => ({
    rolePermissions: {},

    setRolePermissions: (perms) => set((s) => { s.rolePermissions = perms }),

    checkPermission: (user, permission) =>
      hasPermission(user, permission, get().rolePermissions),
  }))
)

export const useCheckPermission = (user: AdminUser | null, permission: PermissionKey) =>
  usePermissionsStore((s) => s.checkPermission(user, permission))
