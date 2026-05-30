import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import { usePermissionsStore } from '@/stores/permissions.store'
import type { RoleDefinition } from '@/lib/rbac/types'

interface RolesResponse {
  roles:       RoleDefinition[]
  permissions: Record<string, string[]>
}

export function useRolesQuery() {
  const setRolePermissions = usePermissionsStore((s) => s.setRolePermissions)

  return useQuery({
    queryKey: queryKeys.roles.list(),
    queryFn: async (): Promise<RolesResponse> => {
      const res = await authFetch('/api/admin/roles')
      if (!res.ok) throw Object.assign(new Error('Failed to fetch roles'), { status: res.status })
      const data = await res.json()
      // Sync permissions to store
      const permsMap: Record<string, string[]> = {}
      for (const role of data.roles ?? []) {
        permsMap[role.id] = role.permissions ?? []
      }
      setRolePermissions(permsMap)
      return data
    },
  })
}
