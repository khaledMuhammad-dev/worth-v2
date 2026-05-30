import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

interface ActivityFilter extends Record<string, unknown> {
  uid?:      string
  action?:   string
  severity?: string
  from?:     string
  to?:       string
  page?:     number
  pageSize?: number
  search?:   string
  sort?:     string
}

export function useActivityQuery(filter: ActivityFilter = {}) {
  return useQuery({
    queryKey: queryKeys.activity.list(filter),
    queryFn: async () => {
      const params = new URLSearchParams()
      Object.entries(filter).forEach(([k, v]) => { if (v) params.set(k, String(v)) })
      const res = await authFetch(`/api/admin/activity?${params}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch activity'), { status: res.status })
      return res.json()
    },
  })
}
