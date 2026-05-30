import { useQuery } from '@tanstack/react-query'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import type { WorkProject } from '@/schemas/work-project.schema'

export function useWorkProjectsQuery() {
  return useQuery({
    queryKey: queryKeys.workProjects.list(),
    queryFn: async () => {
      const res = await authFetch('/api/admin/work')
      if (!res.ok) throw new Error('Failed to fetch projects')
      const data = await res.json()
      return data.projects as WorkProject[]
    },
  })
}

export function useWorkProjectQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.workProjects.detail(slug),
    queryFn: async () => {
      const res = await authFetch(`/api/admin/work/${slug}`)
      if (!res.ok) throw new Error('Failed to fetch project')
      const data = await res.json()
      return data.project as WorkProject
    },
    enabled: Boolean(slug),
  })
}
