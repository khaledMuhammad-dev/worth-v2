import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { Announcement } from '@/schemas/announcement.schema'

export function useAnnouncementsQuery(filter: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: queryKeys.announcements.list(filter),
    queryFn: async (): Promise<{ announcements: Announcement[] }> => {
      const res = await authFetch('/api/admin/announcements')
      if (!res.ok) throw Object.assign(new Error('Failed to fetch announcements'), { status: res.status })
      return res.json()
    },
  })
}
