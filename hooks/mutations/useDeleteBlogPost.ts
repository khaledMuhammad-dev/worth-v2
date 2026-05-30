import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'

export function useDeleteBlogPost() {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (slug: string) => {
      const res = await authFetch(`/api/admin/blog/${slug}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete post')
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.blog.all })
      toast.success('Post deleted')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
