import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { WorkProjectInput } from '@/schemas/work-project.schema'

export function useSaveWorkProject(slug?: string) {
  const qc = useQueryClient()
  const isNew = !slug || slug === 'new'

  return useMutation({
    mutationFn: async (data: WorkProjectInput) => {
      const url = isNew ? '/api/admin/work' : `/api/admin/work/${slug}`
      const method = isNew ? 'POST' : 'PUT'
      const res = await authFetch(url, { method, body: JSON.stringify(data) })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Failed to save project')
      }
      return res.json() as Promise<{ success: boolean; slug?: string }>
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.workProjects.all })
      if (slug) qc.invalidateQueries({ queryKey: queryKeys.workProjects.detail(slug) })
      toast.success(isNew ? 'Project created' : 'Project saved')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
