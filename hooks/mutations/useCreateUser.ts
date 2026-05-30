import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { CreateUserInput } from '@/schemas/user.schema'

export function useCreateUser() {
  const qc = useQueryClient()

  return useMutation({
    mutationKey: ['createUser'],
    mutationFn: async (data: CreateUserInput) => {
      const res = await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw Object.assign(new Error(err.error ?? err.message ?? 'Failed to create user'), { status: res.status })
      }
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all })
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
    meta: { invalidates: [queryKeys.users.all] },
  })
}
