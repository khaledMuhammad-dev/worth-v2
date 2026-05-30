'use client'
import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useBlogRevisionsQuery } from '@/hooks/queries/useBlogQuery'
import { useRestoreRevision } from '@/hooks/mutations/useRestoreRevision'
import { PageHeader } from '@/components/admin/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/admin/shared/ConfirmDialog'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { formatCairo } from '@/lib/utils/timezone'
import { useState } from 'react'
import { PageLoadingSkeleton } from '@/components/admin/shared/LoadingSkeleton'
import { EmptyState } from '@/components/admin/shared/EmptyState'

export default function BlogRevisionsPage() {
  const { t }  = useTranslation('admin')
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()
  const [restoreId, setRestoreId] = useState<string | null>(null)

  const { data, isLoading } = useBlogRevisionsQuery(slug)
  const restoreMutation = useRestoreRevision(slug)

  if (isLoading) return <PageLoadingSkeleton />

  const revisions = data?.revisions ?? []

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('blog.revisions')}>
        <Button variant="secondary" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 me-2" />
          {t('common.back')}
        </Button>
      </PageHeader>

      {revisions.length === 0 ? (
        <EmptyState title={t('blog.noRevisions')} />
      ) : (
        <div className="space-y-3">
          {revisions.map((rev: Record<string, string>) => (
            <Card key={rev.id} className="p-4 dark:bg-sop-surface dark:border-sop-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium dark:text-sop-foreground">
                    {formatCairo(rev.createdAt)}
                  </p>
                  <p className="text-xs text-muted-foreground dark:text-sop-muted">
                    By {rev.author}
                    {rev.note && <span> · {rev.note}</span>}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setRestoreId(rev.id)}
                >
                  <RotateCcw className="h-3.5 w-3.5 me-1.5" />
                  {t('blog.restore')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!restoreId}
        onOpenChange={(o) => !o && setRestoreId(null)}
        title={t('blog.restoreConfirm')}
        description={t('blog.restoreDesc')}
        confirmLabel={t('blog.restore')}
        variant="default"
        onConfirm={() => {
          if (restoreId) {
            restoreMutation.mutate(restoreId, { onSettled: () => setRestoreId(null) })
          }
        }}
        isLoading={restoreMutation.isPending}
      />
    </div>
  )
}
