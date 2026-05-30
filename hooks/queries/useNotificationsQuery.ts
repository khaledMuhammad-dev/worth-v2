import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import { useCurrentUser } from '@/stores/auth.store'
import { useNotificationsStore } from '@/stores/notifications.store'
import type { Notification } from '@/stores/notifications.store'

export function useNotificationsQuery() {
  const user = useCurrentUser()
  const setNotifications = useNotificationsStore((s) => s.setNotifications)

  return useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: async (): Promise<{ notifications: Notification[] }> => {
      if (!user?.uid) return { notifications: [] }
      const res = await authFetch(`/api/admin/notifications/${user.uid}`)
      if (!res.ok) return { notifications: [] }
      const data = await res.json()
      setNotifications(data.notifications ?? [])
      return data
    },
    enabled: !!user?.uid,
    refetchInterval: 60_000,
  })
}
