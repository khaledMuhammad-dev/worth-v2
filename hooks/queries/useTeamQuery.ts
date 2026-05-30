import { useQuery } from '@tanstack/react-query'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import type { TeamMember } from '@/schemas/team.schema'

export function useTeamQuery() {
  return useQuery({
    queryKey: queryKeys.team.list(),
    queryFn: async () => {
      const res = await authFetch('/api/admin/team')
      if (!res.ok) throw new Error('Failed to fetch team')
      const data = await res.json()
      return data.members as TeamMember[]
    },
  })
}
