import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useContentQuery<T>(page: string) {
  return useQuery({
    queryKey: queryKeys.content.page(page),
    queryFn: async (): Promise<T> => {
      const res = await authFetch(`/api/admin/content/${page}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch content'), { status: res.status })
      return res.json()
    },
  })
}
