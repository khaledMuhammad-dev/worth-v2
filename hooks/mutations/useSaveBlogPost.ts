import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { BlogFormValues } from '@/schemas/blog.schema'

interface SaveBlogInput extends BlogFormValues {
  content?: string
}

export function useSaveBlogPost(slug?: string) {
  const qc = useQueryClient()
  const isNew = !slug || slug === 'new'

  return useMutation({
    mutationFn: async (data: SaveBlogInput) => {
      const url = isNew ? '/api/admin/blog' : `/api/admin/blog/${slug}`
      const method = isNew ? 'POST' : 'PUT'
      const res = await authFetch(url, { method, body: JSON.stringify(data) })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message ?? 'Failed to save post')
      }
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.blog.all })
      if (slug) qc.invalidateQueries({ queryKey: queryKeys.blog.detail(slug) })
      toast.success(isNew ? 'Post created' : 'Post saved')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
