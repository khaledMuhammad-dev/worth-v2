import { useQuery } from '@tanstack/react-query'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import type { Brand } from '@/schemas/brand.schema'

export function useBrandsQuery() {
  return useQuery({
    queryKey: queryKeys.brands.list(),
    queryFn: async () => {
      const res = await authFetch('/api/admin/brands')
      if (!res.ok) throw new Error('Failed to fetch brands')
      const data = await res.json()
      return data.brands as Brand[]
    },
  })
}
