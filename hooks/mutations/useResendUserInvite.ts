import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authFetch } from '@/lib/auth/token'

export function useResendUserInvite() {
  return useMutation({
    mutationFn: async (uid: string) => {
      const res = await authFetch(`/api/admin/users/${uid}/resend-invite`, {
        method: 'POST',
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw Object.assign(
          new Error(err.error ?? err.message ?? 'Failed to send invite email'),
          { status: res.status }
        )
      }
      return res.json()
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
