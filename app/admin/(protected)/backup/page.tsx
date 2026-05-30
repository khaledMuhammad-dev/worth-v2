'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useExportBackup } from '@/hooks/mutations/useExportBackup'
import { useCan } from '@/hooks/useCan'
import { PERMISSIONS } from '@/lib/rbac/permissions'
import { Can } from '@/components/admin/auth/Can'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Download, Loader2 } from 'lucide-react'

export default function BackupPage() {
  const { t }  = useTranslation('admin')
  const canView   = useCan(PERMISSIONS.BACKUP_VIEW)
  const canExport = useCan(PERMISSIONS.BACKUP_EXPORT)
  const exportBackup = useExportBackup()
  const [confirm, setConfirm] = useState('')

  if (!canView) {
    return (
      <div>
        <PageHeader title={t('backup.title')} />
        <p className="text-sm text-muted-foreground dark:text-sop-muted text-center py-16">
          {t('common.accessDenied')}
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-xl">
      <PageHeader title={t('backup.title')} />

      <Card className="p-6 dark:bg-sop-surface dark:border-sop-border">
        <h3 className="font-semibold mb-2 dark:text-sop-foreground">{t('backup.exportAll')}</h3>
        <p className="text-sm text-muted-foreground dark:text-sop-muted mb-4">{t('backup.exportDesc')}</p>

        <Can permission={PERMISSIONS.BACKUP_EXPORT}>
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground dark:text-sop-muted">{t('settings.confirmAction')}</p>
            <Input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={t('settings.confirmPlaceholder')}
              className="max-w-xs font-mono"
              disabled={!canExport}
            />
            <Button
              onClick={() => exportBackup.mutate()}
              disabled={!canExport || confirm !== 'CONFIRM' || exportBackup.isPending}
            >
              {exportBackup.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin me-2" />{t('backup.exporting')}</>
              ) : (
                <><Download className="h-4 w-4 me-2" />{t('backup.export')}</>
              )}
            </Button>
          </div>
        </Can>
      </Card>
    </div>
  )
}
