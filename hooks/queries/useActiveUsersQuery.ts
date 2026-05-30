import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { PresenceUser } from '@/lib/presence'
import { PRESENCE_HEARTBEAT_MS } from '@/lib/presence'

export function useActiveUsersQuery() {
  return useQuery({
    queryKey: queryKeys.presence.list(),
    queryFn: async (): Promise<PresenceUser[]> => {
      const res = await authFetch('/api/admin/presence')
      if (!res.ok) throw new Error('Failed to fetch active users')
      const data = await res.json()
      return (data.users ?? []) as PresenceUser[]
    },
    refetchInterval: PRESENCE_HEARTBEAT_MS,
  })
}
