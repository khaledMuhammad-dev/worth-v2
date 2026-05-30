import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export interface MediaItem {
  id:        string
  url:       string
  type:      'image' | 'video'
  label:     string
  usedIn:    string[]
  createdAt: string
  addedBy:   string
}

export function useMediaQuery() {
  return useQuery({
    queryKey: queryKeys.media.list(),
    queryFn: async (): Promise<{ media: MediaItem[] }> => {
      const res = await authFetch('/api/admin/media')
      if (!res.ok) throw Object.assign(new Error('Failed to fetch media'), { status: res.status })
      return res.json()
    },
  })
}
