'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCurrentUser } from '@/stores/auth.store'
import { useExportBackup } from '@/hooks/mutations/useExportBackup'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState } from '@/components/admin/shared/EmptyState'
import { Download, Loader2 } from 'lucide-react'

export default function BackupPage() {
  const { t }  = useTranslation('admin')
  const user   = useCurrentUser()
  const exportBackup = useExportBackup()
  const [confirm, setConfirm] = useState('')

  if (user?.role !== 'super_admin') {
    return (
      <div>
        <PageHeader title={t('backup.title')} />
        <EmptyState
          title={t('backup.superAdminOnly')}
          description="Only super administrators can access backup functionality."
        />
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <PageHeader title={t('backup.title')} />

      <Card className="p-6 dark:bg-sop-surface dark:border-sop-border">
        <h3 className="font-semibold mb-2 dark:text-sop-foreground">{t('backup.exportAll')}</h3>
        <p className="text-sm text-muted-foreground dark:text-sop-muted mb-4">{t('backup.exportDesc')}</p>

        <div className="space-y-3">
          <p className="text-xs text-muted-foreground dark:text-sop-muted">{t('settings.confirmAction')}</p>
          <Input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="CONFIRM"
            className="max-w-xs font-mono"
          />
          <Button
            onClick={() => exportBackup.mutate()}
            disabled={confirm !== 'CONFIRM' || exportBackup.isPending}
          >
            {exportBackup.isPending ? (
              <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('backup.exporting')}</>
            ) : (
              <><Download className="h-4 w-4 me-2" />{t('backup.export')}</>
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
