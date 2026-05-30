import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useBulkAnnouncementAction() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({ ids, action }: { ids: string[]; action: 'delete' | 'activate' | 'deactivate' }) => {
      const res = await authFetch('/api/admin/announcements/bulk', {
        method: 'POST',
        body: JSON.stringify({ ids, action }),
      })
      if (!res.ok) throw new Error('Bulk action failed')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.announcements.all })
      toast.success('Bulk action completed')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
