import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { UpdateUserInput } from '@/schemas/user.schema'

export function useUpdateUser() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({ uid, data }: { uid: string; data: UpdateUserInput }) => {
      const res = await authFetch(`/api/admin/users/${uid}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw Object.assign(new Error(err.error ?? err.message ?? 'Failed to update user'), { status: res.status })
      }
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
      toast.success('User updated successfully')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
