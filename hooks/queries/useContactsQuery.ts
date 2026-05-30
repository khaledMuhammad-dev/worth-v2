import { useQuery } from '@tanstack/react-query'
import { authFetch } from '@/lib/auth/token'
import { queryKeys } from '@/lib/query-keys'
import type { ContactSubmission } from '@/schemas/contact-submission.schema'

export function useContactsQuery() {
  return useQuery({
    queryKey: queryKeys.contacts.list(),
    queryFn: async () => {
      const res = await authFetch('/api/admin/contacts')
      if (!res.ok) throw new Error('Failed to fetch contacts')
      const data = await res.json()
      return data.contacts as ContactSubmission[]
    },
  })
}
