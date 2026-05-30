import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useUpdateRolePerms() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({ roleId, permissions }: { roleId: string; permissions: string[] }) => {
      const res = await authFetch('/api/admin/roles', {
        method: 'PUT',
        body: JSON.stringify({ roleId, permissions }),
      })
      if (!res.ok) throw new Error('Failed to update permissions')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.roles.all })
      toast.success('Permissions saved')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
