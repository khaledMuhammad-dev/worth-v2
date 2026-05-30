import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useBulkUsersAction() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({ uids, action }: { uids: string[]; action: 'delete' | 'activate' | 'deactivate' }) => {
      const res = await authFetch('/api/admin/users/bulk', {
        method: 'POST',
        body: JSON.stringify({ uids, action }),
      })
      if (!res.ok) throw new Error('Bulk action failed')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('Bulk action completed')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
