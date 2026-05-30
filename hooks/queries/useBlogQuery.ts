import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import type { BlogMeta } from '@/schemas/blog.schema'

interface BlogFilter extends Record<string, unknown> {
  status?:   string
  author?:   string
  tags?:     string[]
  search?:   string
  page?:     number
  pageSize?: number
  sort?:     string
}

interface BlogListResponse {
  posts:      BlogMeta[]
  totalCount: number
  pageCount:  number
}

export function useBlogListQuery(filter: BlogFilter = {}) {
  return useQuery({
    queryKey: queryKeys.blog.list(filter),
    queryFn: async (): Promise<BlogListResponse> => {
      const params = new URLSearchParams()
      if (filter.status)   params.set('status', filter.status)
      if (filter.author)   params.set('author', filter.author)
      if (filter.search)   params.set('search', filter.search)
      if (filter.page)     params.set('page', String(filter.page))
      if (filter.pageSize) params.set('pageSize', String(filter.pageSize))
      if (filter.sort)     params.set('sort', filter.sort)
      const res = await authFetch(`/api/admin/blog?${params}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch blog posts'), { status: res.status })
      return res.json()
    },
  })
}

export function useBlogPostQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.blog.detail(slug),
    queryFn: async () => {
      const res = await authFetch(`/api/admin/blog/${slug}`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch post'), { status: res.status })
      return res.json()
    },
    enabled: !!slug && slug !== 'new',
  })
}

export function useBlogRevisionsQuery(slug: string) {
  return useQuery({
    queryKey: queryKeys.blog.revisions(slug),
    queryFn: async () => {
      const res = await authFetch(`/api/admin/blog/${slug}/revisions`)
      if (!res.ok) throw Object.assign(new Error('Failed to fetch revisions'), { status: res.status })
      return res.json()
    },
    enabled: !!slug,
  })
}
