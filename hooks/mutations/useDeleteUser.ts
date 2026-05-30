import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useDeleteUser() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (uid: string) => {
      const res = await authFetch(`/api/admin/users/${uid}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete user')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('User deleted')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
