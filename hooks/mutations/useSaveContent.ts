import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useSaveContent(page: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await authFetch(`/api/admin/save/${page}`, {
        method: 'POST',
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message ?? 'Failed to save content')
      }
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.content.page(page) })
      toast.success('Content saved')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
