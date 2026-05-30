import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authFetch } from '@/lib/auth/token'

export function useExportBackup() {
  return useMutation({
    mutationFn: async () => {
      const res = await authFetch('/api/admin/backup/export', { method: 'POST' })
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `worth-backup-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    },
    onSuccess: () => {
      toast.success('Backup exported successfully')
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}
