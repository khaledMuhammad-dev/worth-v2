import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { AdminUser } from '@/lib/rbac/types'

interface UsersFilter extends Record<string, unknown> {
  role?:     string
  isActive?: boolean
  search?:   string
  page?:     number
  pageSize?: number
  sort?:     string
}

interface UsersResponse {
  users:      AdminUser[]
  totalCount: number
  pageCount:  number
}

export function useUsersQuery(filter: UsersFilter = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(filter),
    queryFn: async (): Promise<UsersResponse> => {
      const params = new URLSearchParams()
      if (filter.role)     params.set('role', filter.role)
      if (filter.isActive !== undefined) params.set('isActive', String(filter.isActive))
      if (filter.search)   params.set('search', filter.search)
      if (filter.page)     params.set('page', String(filter.page))
      if (filter.pageSize) params.set('pageSize', String(filter.pageSize))
      if (filter.sort)     params.set('sort', filter.sort)
      const res = await authFetch(`/api/admin/users?${params}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch users'), { status: res.status })
      return res.json()
    },
  })
}

export function useUserQuery(uid: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(uid),
    queryFn: async (): Promise<AdminUser> => {
      const res = await authFetch(`/api/admin/users/${uid}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch user'), { status: res.status })
      return res.json()
    },
    enabled: !!uid,
  })
}
