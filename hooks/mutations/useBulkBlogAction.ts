import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

type BlogBulkAction = 'delete' | 'publish' | 'unpublish' | 'schedule'

export function useBulkBlogAction() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async ({ slugs, action, publishedAt }: { slugs: string[]; action: BlogBulkAction; publishedAt?: string }) => {
      const res = await authFetch('/api/admin/blog/bulk', {
        method: 'POST',
        body: JSON.stringify({ slugs, action, publishedAt }),
      })
      if (!res.ok) throw new Error('Bulk action failed')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.blog.all })
      toast.success('Bulk action completed')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
