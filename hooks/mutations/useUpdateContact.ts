import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/query-keys'
import { authFetch } from '@/lib/auth/token'
import { contactUpdateSchema } from '@/schemas/contact-submission.schema'
import type { z } from 'zod'

type ContactUpdateInput = z.infer<typeof contactUpdateSchema>

export function useUpdateContact(id: string) {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: async (data: ContactUpdateInput) => {
      const res = await authFetch(`/api/admin/contacts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Failed to update submission')
      }
      return res.json()
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.contacts.all })
      qc.invalidateQueries({ queryKey: queryKeys.contacts.detail(id) })
      toast.success('Submission updated')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
