import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { AnnouncementFormValues } from '@/schemas/announcement.schema'

export function useSaveAnnouncement(id?: string) {
  const qc = useQueryClient()
  const isNew = !id

  return useMutation({
    mutationFn: async (data: AnnouncementFormValues) => {
      const url = isNew ? '/api/admin/announcements' : `/api/admin/announcements/${id}`
      const method = isNew ? 'POST' : 'PUT'
      const res = await authFetch(url, { method, body: JSON.stringify(data) })
      if (!res.ok) throw new Error('Failed to save announcement')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.announcements.all })
      toast.success(isNew ? 'Announcement created' : 'Announcement updated')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
