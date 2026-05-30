import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useRestoreRevision(slug: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (revisionTimestamp: string) => {
      const res = await authFetch(`/api/admin/blog/${slug}/revisions/restore`, {
        method: 'POST',
        body: JSON.stringify({ revisionTimestamp }),
      })
      if (!res.ok) throw new Error('Failed to restore revision')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.blog.detail(slug) })
      qc.invalidateQueries({ queryKey: queryKeys.blog.revisions(slug) })
      toast.success('Revision restored')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
